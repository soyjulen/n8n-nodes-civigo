import {
    IDataObject,
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';

import {
    civicrmApiRequest,
} from './GenericFunctions';

export class CiviCrm implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'CiviCRM',
        name: 'civiCrm',
        icon: 'file:civicrm.svg',
        group: ['transform'],
        version: 1,
        subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
        description: 'Consume CiviCRM API',
        defaults: {
            name: 'CiviCRM',
        },
        inputs: ['main'],
        outputs: ['main'],
        credentials: [
            {
                name: 'civiCrmApi',
                required: true,
            },
        ],
        properties: [
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: 'Contact',
                        value: 'contact',
                    },
                    {
                        name: 'Generic',
                        value: 'generic',
                    },
                ],
                default: 'contact',
            },
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                displayOptions: {
                    show: {
                        resource: [
                            'contact',
                        ],
                    },
                },
                options: [
                    {
                        name: 'Create',
                        value: 'create',
                        description: 'Create a contact',
                        action: 'Create a contact',
                    },
                    {
                        name: 'Get',
                        value: 'get',
                        description: 'Get a contact',
                        action: 'Get a contact',
                    },
                    {
                        name: 'Get Many',
                        value: 'getAll',
                        description: 'Get many contacts',
                        action: 'Get many contacts',
                    },
                    {
                        name: 'Update',
                        value: 'update',
                        description: 'Update a contact',
                        action: 'Update a contact',
                    },
                ],
                default: 'create',
            },
            // Operation: generic
            {
                displayName: 'Entity',
                name: 'entity',
                type: 'string',
                displayOptions: {
                    show: {
                        resource: [
                            'generic',
                        ],
                    },
                },
                default: '',
                required: true,
                description: 'The entity to operate on',
            },
            {
                displayName: 'Action',
                name: 'action',
                type: 'string',
                displayOptions: {
                    show: {
                        resource: [
                            'generic',
                        ],
                    },
                },
                default: '',
                required: true,
                description: 'The action to perform',
            },
            {
                displayName: 'Parameters',
                name: 'parameters',
                type: 'json',
                displayOptions: {
                    show: {
                        resource: [
                            'generic',
                        ],
                    },
                },
                default: '{}',
                description: 'Parameters to send with the request',
            },
            // Operation: contact:create
            {
                displayName: 'Contact Type',
                name: 'contactType',
                type: 'options',
                options: [
                    {
                        name: 'Individual',
                        value: 'Individual',
                    },
                    {
                        name: 'Organization',
                        value: 'Organization',
                    },
                    {
                        name: 'Household',
                        value: 'Household',
                    },
                ],
                default: 'Individual',
                displayOptions: {
                    show: {
                        resource: [
                            'contact',
                        ],
                        operation: [
                            'create',
                        ],
                    },
                },
                required: true,
            },
            {
                displayName: 'Additional Fields',
                name: 'additionalFields',
                type: 'collection',
                placeholder: 'Add Field',
                default: {},
                displayOptions: {
                    show: {
                        resource: [
                            'contact',
                        ],
                        operation: [
                            'create',
                            'update',
                        ],
                    },
                },
                options: [
                    {
                        displayName: 'First Name',
                        name: 'first_name',
                        type: 'string',
                        default: '',
                    },
                    {
                        displayName: 'Last Name',
                        name: 'last_name',
                        type: 'string',
                        default: '',
                    },
                    {
                        displayName: 'Email',
                        name: 'email',
                        type: 'string',
                        default: '',
                    },
                    {
                        displayName: 'Contact ID',
                        name: 'id',
                        type: 'string',
                        default: '',
                        description: 'ID of the contact to update',
                        displayOptions: {
                            show: {
                                '/operation': ['update']
                            }
                        }
                    },
                ],
            },
            // Operation: contact:get
            {
                displayName: 'Contact ID',
                name: 'contactId',
                type: 'string',
                displayOptions: {
                    show: {
                        resource: [
                            'contact',
                        ],
                        operation: [
                            'get',
                        ],
                    },
                },
                default: '',
                required: true,
                description: 'ID of the contact to retrieve',
            },
            // Operation: contact:getAll
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                displayOptions: {
                    show: {
                        resource: [
                            'contact',
                        ],
                        operation: [
                            'getAll',
                        ],
                    },
                },
                default: 50,
                description: 'Max number of results to return',
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];
        const length = items.length;
        let responseData;
        const resource = this.getNodeParameter('resource', 0) as string;
        const operation = this.getNodeParameter('operation', 0) as string;

        for (let i = 0; i < length; i++) {
            try {
                if (resource === 'contact') {
                    if (operation === 'create') {
                        const contactType = this.getNodeParameter('contactType', i) as string;
                        const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

                        const body = {
                            contact_type: contactType,
                            ...additionalFields,
                        };

                        responseData = await civicrmApiRequest.call(this, 'Contact', 'create', body);
                    }
                    else if (operation === 'update') {
                        const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
                        responseData = await civicrmApiRequest.call(this, 'Contact', 'update', additionalFields);
                    }
                    else if (operation === 'get') {
                        const contactId = this.getNodeParameter('contactId', i) as string;
                        responseData = await civicrmApiRequest.call(this, 'Contact', 'get', { id: contactId });
                    }
                    else if (operation === 'getAll') {
                        const limit = this.getNodeParameter('limit', i) as number;
                        responseData = await civicrmApiRequest.call(this, 'Contact', 'get', { options: { limit } });
                    }
                }
                else if (resource === 'generic') {
                    const entity = this.getNodeParameter('entity', i) as string;
                    const action = this.getNodeParameter('action', i) as string;
                    const parameters = this.getNodeParameter('parameters', i) as IDataObject;

                    responseData = await civicrmApiRequest.call(this, entity, action, parameters);
                }

                const executionData = this.helpers.constructExecutionMetaData(
                    this.helpers.returnJsonArray(responseData as IDataObject[]),
                    { itemData: { item: i } },
                );
                returnData.push(...executionData);

            } catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({ json: { error: error.message } });
                    continue;
                }
                throw error;
            }
        }

        return [returnData];
    }
}
