import { N8nAPI } from '../utils/api';
import { getConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { validateWorkflowFile, sanitizeWorkflowForApi } from '../utils/validators';
import { CommandOptions } from '../types';
import * as path from 'path';

export async function uploadCommand(options: CommandOptions): Promise<void> {
  const spinner = logger.spinner('Uploading workflow...');
  
  try {
    const config = getConfig({ baseUrl: options.baseUrl, apiKey: options.apiKey });
    const api = new N8nAPI(config);
    
    if (!options.file) {
      spinner.fail('No workflow file specified');
      logger.error('Please specify a workflow file with --file option');
      logger.info('Example: npm run upload -- --file ./workflows/my-workflow.json');
      process.exit(1);
    }
    
    // Validate and load workflow
    const workflow = validateWorkflowFile(options.file);
    const payload = sanitizeWorkflowForApi(workflow);

    // Determine target name: CLI > file content > filename (without .json)
    const filenameFallback = path.basename(options.file, path.extname(options.file));
    const targetName = options.name || (payload as any).name || workflow.name || filenameFallback;
    if (!targetName) {
      spinner.fail('Workflow name is required');
      logger.error('Provide --name or ensure the JSON contains a name');
      process.exit(1);
    }
    (payload as any).name = targetName;
    
    // Override name if provided
    if (options.name) {
      (payload as any).name = options.name;
    }
    
    let existing = null as any;
    if (!options.createNew) {
      spinner.text = 'Checking for existing workflow...';
      existing = await api.findWorkflowByName(targetName);
    }
    
    let result: any;
    if (existing) {
      spinner.text = `Updating existing workflow "${targetName}"...`;
      // Preserve the active state unless explicitly set
      if (workflow.active === undefined) {
        workflow.active = existing.active;
      }
      result = await api.updateWorkflow(existing.id, payload);
      {
        const resultName = (result && result.name) || targetName;
        const resultId = (result && result.id) || 'unknown';
        const resultActive = result && typeof result.active === 'boolean' ? result.active : false;
        spinner.succeed(`Workflow "${resultName}" updated successfully!`);
        logger.info(`Workflow ID: ${resultId}`);
        logger.info(`Status: ${resultActive ? '🟢 Active' : '⚫ Inactive'}`);
      }
    } else {
      spinner.text = 'Creating new workflow...';
      result = await api.createWorkflow(payload as any);
      {
        const resultName = (result && result.name) || targetName;
        const resultId = (result && result.id) || 'unknown';
        const resultActive = result && typeof result.active === 'boolean' ? result.active : false;
        spinner.succeed(`Workflow "${resultName}" created successfully!`);
        logger.info(`Workflow ID: ${resultId}`);
        logger.info(`Status: ${resultActive ? '🟢 Active' : '⚫ Inactive'}`);
      }
    }
    
    // Show the file that was uploaded
    logger.info(`Source: ${path.resolve(options.file)}`);
  } catch (error) {
    spinner.fail('Upload failed');
    logger.error(error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}