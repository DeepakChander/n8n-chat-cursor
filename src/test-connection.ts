import { N8nAPI } from './utils/api';
import { getConfig } from './utils/config';
import { logger } from './utils/logger';
import chalk from 'chalk';
import * as dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  console.log(chalk.cyan.bold('\n🔍 Testing n8n Connection\n'));
  console.log(chalk.gray('─'.repeat(50)));
  
  try {
    const config = getConfig();
    
    console.log(chalk.bold('Configuration:'));
    console.log(`  📍 URL: ${chalk.yellow(config.baseUrl)}`);
    console.log(`  🔑 API Key: ${chalk.yellow(config.apiKey.substring(0, 15))}...`);
    console.log(chalk.gray('─'.repeat(50)));
    
    const api = new N8nAPI(config);
    
    console.log('\n' + chalk.bold('Testing API connection...'));
    const workflows = await api.getAllWorkflows();
    
    logger.success('Connection successful! ✨');
    console.log(chalk.gray('─'.repeat(50)));
    
    if (workflows.length > 0) {
      console.log(chalk.bold(`\nFound ${workflows.length} workflow(s):\n`));
      workflows.forEach((w, i) => {
        const status = w.active ? chalk.green('🟢 Active') : chalk.gray('⚫ Inactive');
        console.log(`  ${i + 1}. ${status} ${chalk.bold(w.name)}`);
        console.log(`     ${chalk.dim(`ID: ${w.id}`)}`);
      });
    } else {
      console.log(chalk.yellow('\n📝 No workflows found in your n8n instance'));
      console.log(chalk.dim('Upload your first workflow using:'));
      console.log(chalk.cyan('npm run upload -- --file ./workflows/your-workflow.json'));
    }
    
    console.log(chalk.gray('\n─'.repeat(50)));
    console.log(chalk.green.bold('✅ All systems operational!\n'));
    
  } catch (error) {
    console.log(chalk.gray('─'.repeat(50)));
    logger.error('Connection failed!');
    console.error(chalk.red('\n' + (error instanceof Error ? error.message : 'Unknown error')));
    
    console.log(chalk.yellow.bold('\n💡 Troubleshooting Guide:\n'));
    console.log('1. ' + chalk.bold('Check if n8n is running:'));
    console.log('   ' + chalk.cyan('npx n8n start'));
    console.log('\n2. ' + chalk.bold('Verify your .env file has correct values:'));
    console.log('   ' + chalk.gray('N8N_BASE_URL=http://localhost:5678'));
    console.log('   ' + chalk.gray('N8N_API_KEY=n8n_api_...'));
    console.log('\n3. ' + chalk.bold('Get API key from n8n:'));
    console.log('   ' + chalk.gray('Settings → API → Create API Key'));
    console.log('\n4. ' + chalk.bold('For n8n cloud, use:'));
    console.log('   ' + chalk.gray('N8N_BASE_URL=https://your-instance.app.n8n.cloud'));
    console.log(chalk.gray('\n─'.repeat(50)));
    process.exit(1);
  }
}

testConnection();