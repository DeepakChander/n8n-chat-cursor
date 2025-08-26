import axios, { AxiosInstance, AxiosError } from 'axios';
import { N8nConfig, Workflow, WorkflowResponse, ExecutionResponse } from '../types';

export class N8nAPI {
  private client: AxiosInstance;

  constructor(config: N8nConfig) {
    this.client = axios.create({
      baseURL: `${config.baseUrl}/api/v1`,
      headers: {
        'X-N8N-API-KEY': config.apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000
    });

    // Add response interceptor for better error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          const status = error.response.status;
          const data: any = error.response.data;
          
          if (status === 401) {
            throw new Error('Authentication failed. Please check your API key.');
          } else if (status === 404) {
            throw new Error('API endpoint not found. Please check your n8n version and base URL.');
          } else if (status === 500) {
            throw new Error('n8n server error. Please check if n8n is running properly.');
          } else if (data && data.message) {
            throw new Error(`n8n API error: ${data.message}`);
          } else {
            throw new Error(`Request failed with status ${status}`);
          }
        } else if (error.request) {
          throw new Error(`Cannot connect to n8n at ${config.baseUrl}. Please check:\n  1. n8n is running\n  2. The URL is correct\n  3. No firewall blocking the connection`);
        } else {
          throw new Error(`Request setup error: ${error.message}`);
        }
      }
    );
  }

  async getAllWorkflows(): Promise<WorkflowResponse[]> {
    try {
      const response = await this.client.get('/workflows');
      return response.data.data || [];
    } catch (error) {
      throw error;
    }
  }

  async getWorkflow(id: string): Promise<Workflow> {
    const response = await this.client.get(`/workflows/${id}`);
    return response.data.data;
  }

  async createWorkflow(workflow: Workflow): Promise<WorkflowResponse> {
    const response = await this.client.post('/workflows', workflow);
    return response.data.data || response.data;
  }

  async updateWorkflow(id: string, workflow: Partial<Workflow>): Promise<WorkflowResponse> {
    try {
      const response = await this.client.patch(`/workflows/${id}`, workflow);
      return response.data.data;
    } catch {
      // Fallback for environments that don't allow PATCH
      const response = await this.client.put(`/workflows/${id}`, workflow as any);
      return response.data.data || response.data;
    }
  }

  async deleteWorkflow(id: string): Promise<void> {
    await this.client.delete(`/workflows/${id}`);
  }

  async activateWorkflow(id: string): Promise<WorkflowResponse> {
    // Try multiple endpoints for compatibility
    try {
      const response = await this.client.patch(`/workflows/${id}`, { active: true });
      return response.data.data;
    } catch {
      // Some versions use POST /workflows/{id}/activate
      const response = await this.client.post(`/workflows/${id}/activate`);
      return response.data.data || response.data;
    }
  }

  async deactivateWorkflow(id: string): Promise<WorkflowResponse> {
    try {
      const response = await this.client.patch(`/workflows/${id}`, { active: false });
      return response.data.data;
    } catch {
      const response = await this.client.post(`/workflows/${id}/deactivate`);
      return response.data.data || response.data;
    }
  }

  async executeWorkflow(id: string): Promise<ExecutionResponse> {
    // Prefer /executions with workflowId for broader compatibility
    try {
      const response = await this.client.post(`/executions`, { workflowId: id });
      return response.data.data || response.data;
    } catch (error: any) {
      // Fallbacks for older endpoints
      try {
        const response = await this.client.post(`/workflows/${id}/execute`);
        return response.data.data || response.data;
      } catch {
        try {
          const response = await this.client.post(`/workflows/run/${id}`);
          return response.data.data || response.data;
        } catch {
          throw new Error(`API endpoint not found. Please check your n8n version and base URL.`);
        }
      }
    }
  }

  async findWorkflowByName(name: string): Promise<WorkflowResponse | null> {
    const workflows = await this.getAllWorkflows();
    return workflows.find(w => w.name === name) || null;
  }
}