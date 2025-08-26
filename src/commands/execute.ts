import { N8nAPI } from '../utils/api';
import { getConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { validateWorkflowId } from '../utils/validators';
import { CommandOptions } from '../types';
import inquirer from 'inquirer';
import chalk from 'chalk';

export async function executeCommand(options: CommandOptions): Promise<void> {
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
        logger.error('No workflows found to execute');
        return;
      }
      
      const { selectedWorkflow } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selectedWorkflow',
          message: 'Select workflow to execute:',
          choices: workflows.map(w => ({
            name: `${w.name} (ID: ${w.id}) - ${w.active ? chalk.green('Active') : chalk.red('Inactive')}`,
            value: w.id,
            disabled: !w.active ? 'Workflow must be active to execute' : false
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
    
    // Check if workflow is active
    spinner.start('Checking workflow status...');
    const workflow = await api.getWorkflow(workflowId);
    
    if (!workflow.active) {
      spinner.fail('Workflow is not active');
      const { shouldActivate } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'shouldActivate',
          message: 'Workflow must be active to execute. Activate it now?',
          default: true
        }
      ]);
      
      if (shouldActivate) {
        spinner.start('Activating workflow...');
        await api.activateWorkflow(workflowId);
        spinner.succeed('Workflow activated');
      } else {
        logger.info('Execution cancelled');
        return;
      }
    }
    
    spinner.start('Executing workflow...');
    const execution = await api.executeWorkflow(workflowId);
    
    spinner.succeed('Workflow executed successfully!');
    logger.info(`Execution ID: ${execution.id}`);
    logger.info(`Status: ${execution.finished ? '✅ Finished' : '⏳ Running'}`);
    logger.info(`Started at: ${new Date(execution.startedAt).toLocaleString()}`);
    
    if (execution.stoppedAt) {
      logger.info(`Stopped at: ${new Date(execution.stoppedAt).toLocaleString()}`);
    }
  } catch (error) {
    spinner.fail('Execution failed');
    logger.error(error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}