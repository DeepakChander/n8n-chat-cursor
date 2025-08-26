import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import { N8nConfig } from '../types';
import chalk from 'chalk';

dotenv.config();

export function getConfig(overrides?: { baseUrl?: string; apiKey?: string }): N8nConfig {
  const baseUrl = overrides?.baseUrl || process.env.N8N_BASE_URL;
  const apiKey = overrides?.apiKey || process.env.N8N_API_KEY;
  const workflowFolder = process.env.DEFAULT_WORKFLOW_FOLDER || './workflows';

  if (!baseUrl || !apiKey) {
    console.error(chalk.red('❌ Missing configuration!'));
    console.error(chalk.yellow('Please set N8N_BASE_URL and N8N_API_KEY in your .env file or pass --base-url/--api-key via CLI'));
    console.error(chalk.gray('\nExample .env file:'));
    console.error(chalk.gray('N8N_BASE_URL=http://localhost:5678'));
    console.error(chalk.gray('N8N_API_KEY=n8n_api_your_key_here'));
    process.exit(1);
  }

  // Ensure the workflow folder exists
  const absolutePath = path.resolve(workflowFolder);
  if (!fs.existsSync(absolutePath)) {
    fs.mkdirSync(absolutePath, { recursive: true });
  }

  return {
    baseUrl: baseUrl.replace(/\/$/, ''), // Remove trailing slash
    apiKey,
    workflowFolder: absolutePath
  };
}