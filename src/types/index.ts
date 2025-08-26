export interface N8nConfig {
    baseUrl: string;
    apiKey: string;
    workflowFolder: string;
  }
  
  export interface Workflow {
    id?: string;
    name: string;
    active: boolean;
    nodes: any[];
    connections: any;
    settings?: any;
    staticData?: any;
    tags?: any[];
  }
  
  export interface WorkflowResponse {
    id: string;
    name: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface ExecutionResponse {
    id: string;
    finished: boolean;
    mode: string;
    startedAt: string;
    stoppedAt?: string;
    workflowId: string;
    data?: any;
  }
  
  export interface CommandOptions {
    file?: string;
    name?: string;
    id?: string;
    active?: boolean;
    baseUrl?: string;
    apiKey?: string;
    createNew?: boolean;
  }