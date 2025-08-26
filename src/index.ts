#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { uploadCommand } from './commands/upload';
import { renameCommand } from './commands/rename';
import { executeCommand } from './commands/execute';
import { activateCommand } from './commands/activate';
import { deactivateCommand } from './commands/deactivate';
import { listCommand } from './commands/list';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const program = new Command();

// ASCII Art Banner
const banner = chalk.cyan(`
╔════════════════════════════════════════╗
║      n8n Dev-Link CLI Tool v1.0.0      ║
║    Manage n8n workflows from your IDE   ║
╚════════════════════════════════════════╝
`);

program
  .name('n8n-dev-link')
  .description('CLI tool to manage n8n workflows from your IDE')
  .version('1.0.0');

program
  .command('upload')
  .description('Upload a workflow JSON file to n8n')
  .option('-f, --file <path>', 'Path to workflow JSON file')
  .option('-n, --name <name>', 'Override workflow name')
  .option('--create-new', 'Always create a new workflow instead of updating by name')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(uploadCommand);

program
  .command('rename')
  .description('Rename an existing workflow')
  .option('-i, --id <id>', 'Workflow ID')
  .option('-n, --name <name>', 'New workflow name')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(renameCommand);

program
  .command('execute')
  .description('Execute a workflow')
  .option('-i, --id <id>', 'Workflow ID')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(executeCommand);

program
  .command('activate')
  .description('Activate a workflow')
  .option('-i, --id <id>', 'Workflow ID')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(activateCommand);

program
  .command('deactivate')
  .description('Deactivate a workflow')
  .option('-i, --id <id>', 'Workflow ID')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(deactivateCommand);

program
  .command('list')
  .description('List all workflows in your n8n instance')
  .option('--base-url <url>', 'Override n8n base URL')
  .option('--api-key <key>', 'Override n8n API key')
  .action(listCommand);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  console.log(banner);
  program.outputHelp();
  console.log(chalk.gray('\nExamples:'));
  console.log(chalk.gray('  $ npm run list'));
  console.log(chalk.gray('  $ npm run upload -- --file ./workflows/my-workflow.json'));
  console.log(chalk.gray('  $ npm run execute -- --id 1'));
  console.log(chalk.gray('\nFor more info, check the README.md'));
}

program.parse(process.argv);