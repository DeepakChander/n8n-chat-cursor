import { N8nAPI } from '../utils/api';
import { getConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { validateWorkflowId } from '../utils/validators';
import { CommandOptions } from '../types';
import inquirer from 'inquirer';

export async function renameCommand(options: CommandOptions): Promise<void> {
  const spinner = logger.spinner('Loading...');
  
  try {
    const config = getConfig({ baseUrl: options.baseUrl, apiKey: options.apiKey });
    const api = new N8nAPI(config);
    
    let workflowId = options.id;
    let newName = options.name;
    
    // If no ID provided, show list to select
    if (!workflowId) {
      spinner.stop();
      const workflows = await api.getAllWorkflows();
      
      if (workflows.length === 0) {
        logger.error('No workflows found to rename');
        return;
      }
      
      const { selectedWorkflow } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selectedWorkflow',
          message: 'Select workflow to rename:',
          choices: workflows.map(w => ({
            name: `${w.name} (ID: ${w.id})`,
            value: w.id
          }))
        }
      ]);
      
      workflowId = selectedWorkflow;
    }
    
    // If no new name provided, prompt for it
    if (!newName) {
      const { inputName } = await inquirer.prompt([
        {
          type: 'input',
          name: 'inputName',
          message: 'Enter new workflow name:',
          validate: (input) => input.length > 0 || 'Name cannot be empty'
        }
      ]);
      
      newName = inputName;
    }
    
    // Type guards to ensure both values are defined
    if (!workflowId) {
      throw new Error('No workflow ID provided');
    }
    
    if (!newName) {
      throw new Error('No new name provided');
    }
    
    // Validate and rename
    validateWorkflowId(workflowId);
    
    spinner.start('Renaming workflow...');
    const result = await api.updateWorkflow(workflowId, { name: newName });
    
    spinner.succeed(`Workflow renamed successfully!`);
    logger.info(`New name: "${result.name}"`);
    logger.info(`ID: ${result.id}`);
  } catch (error) {
    spinner.fail('Rename failed');
    logger.error(error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}