import * as fs from 'fs';
import * as path from 'path';
import { Workflow } from '../types';

export function validateWorkflowFile(filePath: string): Workflow {
  const absolutePath = path.resolve(filePath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Workflow file not found: ${filePath}`);
  }

  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  
  try {
    const workflow = JSON.parse(fileContent);
    
    // Basic validation
    if (!workflow.name) {
      throw new Error('Workflow must have a name');
    }
    
    if (!workflow.nodes || !Array.isArray(workflow.nodes)) {
      throw new Error('Workflow must have nodes array');
    }
    
    // Set default values if not present
    if (workflow.active === undefined) {
      workflow.active = false;
    }
    
    if (!workflow.connections) {
      workflow.connections = {};
    }
    
    return workflow;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in workflow file: ${error.message}`);
    }
    throw error;
  }
}

export function validateWorkflowId(id: string): void {
  if (!id || typeof id !== 'string') {
    throw new Error('Invalid workflow ID');
  }
}

// Keep only properties that n8n API accepts on create/update
export function sanitizeWorkflowForApi(input: any): Partial<Workflow> {
  const sanitized: Partial<Workflow> = {
    name: input?.name,
    nodes: input?.nodes,
    connections: input?.connections,
    settings: input?.settings,
    staticData: input?.staticData,
  };

  // Drop undefined keys
  Object.keys(sanitized).forEach((key) => {
    if ((sanitized as any)[key] === undefined) {
      delete (sanitized as any)[key];
    }
  });

  return sanitized;
}