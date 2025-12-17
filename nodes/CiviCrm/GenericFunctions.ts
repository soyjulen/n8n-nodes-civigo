import {
    IDataObject,
    IExecuteFunctions,
    IHookFunctions,
    ILoadOptionsFunctions,
} from 'n8n-workflow';

export async function civicrmApiRequest(
    this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions,
    entity: string,
    action: string,
    body: IDataObject = {},
    qs: IDataObject = {},
    uri?: string,
): Promise<any> {
    const credentials = await this.getCredentials('civiCrmApi');
    const baseUrl = (credentials.url as string).replace(/\/$/, ''); // Remove trailing slash

    // Default to API v4 endpoint structure
    // Endpoint: [BaseURL]/civicrm/ajax/api4/[Entity]/[Action]
    // Note: This relies on the site having the API v4 accessible via this AJAX endpoint or a REST endpoint mapping to it.
    // A more robust REST endpoint might be /civicrm/api/v4/... but often sites use the ajax endpoint or similar.
    // Let's stick to the path used in the credential test: /civicrm/ajax/api4/

    const endpoint = `/civicrm/ajax/api4/${entity}/${action}`;
    const url = uri || `${baseUrl}${endpoint}`;

    const options: IDataObject = {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded', // CiviCRM often expects form-urlencoded for the 'params' key if using that style, but let's try sending JSON body first or 'params' as a JSON string.
            // APIv4 often accepts parameters parameters directly in body if Content-Type is application/json?
            // Actually, for the ajax endpoint, it usually expects `params` as a JSON string in the body or query.
            // Let's try sending as form-data with 'params' key containing the JSON.
        },
        method: 'POST',
        uri: url,
        qs,
        form: {
            params: JSON.stringify(body),
        },
        json: true
    };

    try {
        const response = await this.helpers.requestWithAuthentication.call(this, 'civiCrmApi', options);
        // APIv4 returns { values: [...], ... }
        if (response.values) {
            return response.values;
        }
        return response;
    } catch (error) {
        throw error;
    }
}
