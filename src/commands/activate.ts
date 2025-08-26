import { N8nAPI } from '../utils/api';
import { getConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { validateWorkflowId } from '../utils/validators';
import { CommandOptions } from '../types';
import inquirer from 'inquirer';

export async function activateCommand(options: CommandOptions): Promise<void> {
  const spinner = logger.spinner('Loading...');
  
  try {
    const config = getConfig({ baseUrl: options.baseUrl, apiKey: options.apiKey });
    const api = new N8nAPI(config);
    
    let workflowId = options.id;
    
    // If no ID provided, show list to select
    if (!workflowId) {
      spinner.stop();
      const workflows = await api.getAllWorkflows();
      
      if (workflows.length === 0) {
        logger.error('No workflows found');
        return;
      }
      
      const inactiveWorkflows = workflows.filter(w => !w.active);
      
      if (inactiveWorkflows.length === 0) {
        logger.success('All workflows are already active! 🎉');
        return;
      }
      
      const { selectedWorkflow } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selectedWorkflow',
          message: 'Select workflow to activate:',
          choices: inactiveWorkflows.map(w => ({
            name: `${w.name} (ID: ${w.id})`,
            value: w.id
          }))
        }
      ]);
      
      workflowId = selectedWorkflow;
    }
    
    // Type guard to ensure workflowId is defined
    if (!workflowId) {
      throw new Error('No workflow ID provided');
    }
    
    validateWorkflowId(workflowId);
    
    spinner.start('Activating workflow...');
    const result = await api.activateWorkflow(workflowId);
    
    spinner.succeed('Workflow activated successfully!');
    logger.success(`"${result.name}" is now active`);
    logger.info(`ID: ${result.id}`);
  } catch (error) {
    spinner.fail('Activation failed');
    logger.error(error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}