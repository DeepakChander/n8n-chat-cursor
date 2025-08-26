import { N8nAPI } from '../utils/api';
import { getConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { CommandOptions } from '../types';
import chalk from 'chalk';

export async function listCommand(options: CommandOptions): Promise<void> {
  const spinner = logger.spinner('Fetching workflows...');
  
  try {
    const config = getConfig({ baseUrl: options.baseUrl, apiKey: options.apiKey });
    const api = new N8nAPI(config);
    
    const workflows = await api.getAllWorkflows();
    spinner.stop();
    
    if (workflows.length === 0) {
      logger.info('No workflows found in your n8n instance');
      logger.info('Upload a workflow using: npm run upload -- --file ./workflows/your-workflow.json');
      return;
    }
    
    console.log(chalk.bold.cyan('\n📋 Your n8n Workflows:\n'));
    console.log(chalk.gray('─'.repeat(60)));
    
    workflows.forEach((workflow, index) => {
      const status = workflow.active ? chalk.green('● Active  ') : chalk.gray('○ Inactive');
      const name = chalk.bold.white(workflow.name);
      const id = chalk.dim(`ID: ${workflow.id}`);
      const created = new Date(workflow.createdAt).toLocaleDateString();
      
      console.log(`${chalk.cyan(String(index + 1).padStart(2))}. ${status} ${name}`);
      console.log(`    ${id} | Created: ${chalk.dim(created)}`);
      console.log(chalk.gray('─'.repeat(60)));
    });
    
    console.log(chalk.dim(`\nTotal: ${workflows.length} workflow(s)`));
    console.log(chalk.dim(`Instance: ${config.baseUrl}\n`));
  } catch (error) {
    spinner.fail('Failed to fetch workflows');
    logger.error(error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}