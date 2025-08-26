import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import chalk from 'chalk';

console.log(chalk.cyan.bold('=== n8n Dev-Link Debug Tool ===\n'));

// Load .env file
const envPath = path.resolve('.env');
console.log(chalk.bold('Environment File:'));
console.log(`📁 Path: ${envPath}`);
console.log(`✓ Exists: ${fs.existsSync(envPath) ? chalk.green('Yes') : chalk.red('No')}`);

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    console.log('\n' + chalk.bold('.env content (sensitive data hidden):'));
    envContent.split('\n').forEach(line => {
        if (line.trim() && line.includes('=')) {
            const [key, value] = line.split('=');
            if (key.includes('API_KEY')) {
                console.log(`  ${key}=${value ? chalk.dim(value.substring(0, 15) + '...') : chalk.red('EMPTY')}`);
            } else {
                console.log(`  ${line}`);
            }
        }
    });
}

// Load environment variables
dotenv.config();

console.log('\n' + chalk.bold('Loaded Environment Variables:'));
console.log(`N8N_BASE_URL: ${process.env.N8N_BASE_URL ? chalk.green(process.env.N8N_BASE_URL) : chalk.red('❌ NOT SET')}`);
console.log(`N8N_API_KEY: ${process.env.N8N_API_KEY ? chalk.green('✓ Set (hidden)') : chalk.red('❌ NOT SET')}`);
console.log(`DEFAULT_WORKFLOW_FOLDER: ${process.env.DEFAULT_WORKFLOW_FOLDER || chalk.dim('./workflows (default)')}`);

// Check workflow file
console.log('\n' + chalk.bold('Workflow Files:'));
const workflowsPath = path.resolve('./workflows');
console.log(`📁 Workflows folder: ${workflowsPath}`);
console.log(`✓ Exists: ${fs.existsSync(workflowsPath) ? chalk.green('Yes') : chalk.red('No')}`);

if (fs.existsSync(workflowsPath)) {
    const files = fs.readdirSync(workflowsPath).filter(f => f.endsWith('.json'));
    if (files.length > 0) {
        console.log(`📄 JSON files found: ${files.length}`);
        files.forEach(file => {
            console.log(`   - ${file}`);
        });
    } else {
        console.log(chalk.yellow('   No JSON files found in workflows folder'));
    }
}

if (!process.env.N8N_BASE_URL || !process.env.N8N_API_KEY) {
    console.log('\n' + chalk.red.bold('❌ Missing required environment variables!'));
    console.log('\n' + chalk.yellow('📝 Your .env file should look like:'));
    console.log(chalk.gray('N8N_BASE_URL=http://localhost:5678'));
    console.log(chalk.gray('N8N_API_KEY=n8n_api_YOUR_ACTUAL_KEY_HERE'));
    console.log(chalk.gray('DEFAULT_WORKFLOW_FOLDER=./workflows'));
    process.exit(1);
}

// Test connection
console.log('\n' + chalk.bold('Testing n8n Connection:'));
console.log(`🔗 Connecting to: ${process.env.N8N_BASE_URL}`);

// First test if n8n is reachable
const testBasicConnection = async () => {
    try {
        const response = await axios.get(process.env.N8N_BASE_URL!, { timeout: 5000 });
        console.log(chalk.green('✓ n8n server is reachable'));
        return true;
    } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
            console.log(chalk.red('❌ Cannot connect to n8n'));
            console.log(chalk.yellow('\nPossible issues:'));
            console.log('  1. n8n is not running - Start with: ' + chalk.cyan('npx n8n start'));
            console.log('  2. Wrong URL - Check N8N_BASE_URL in .env');
            console.log('  3. Firewall blocking connection');
        } else {
            console.log(chalk.yellow('⚠️  n8n might be running but not responding as expected'));
        }
        return false;
    }
};

// Test API authentication
const testAPIConnection = async () => {
    try {
        const response = await axios.get(
            `${process.env.N8N_BASE_URL}/api/v1/workflows`,
            {
                headers: {
                    'X-N8N-API-KEY': process.env.N8N_API_KEY!,
                    'Accept': 'application/json'
                },
                timeout: 10000
            }
        );
        
        console.log(chalk.green('✓ API authentication successful'));
        const workflows = response.data.data || [];
        console.log(chalk.green(`✓ Found ${workflows.length} workflow(s)`));
        
        if (workflows.length > 0) {
            console.log('\n' + chalk.bold('Existing workflows:'));
            workflows.forEach((w: any, i: number) => {
                const status = w.active ? chalk.green('Active') : chalk.gray('Inactive');
                console.log(`  ${i + 1}. ${w.name} (ID: ${w.id}) - ${status}`);
            });
        }
        
        console.log('\n' + chalk.green.bold('✅ Everything is working correctly!'));
        console.log(chalk.dim('\nYou can now use the following commands:'));
        console.log(chalk.cyan('  npm run list'));
        console.log(chalk.cyan('  npm run upload -- --file ./workflows/your-workflow.json'));
        console.log(chalk.cyan('  npm run execute -- --id 1'));
        
    } catch (error: any) {
        if (error.response) {
            console.log(chalk.red('❌ API authentication failed'));
            console.log(`Status: ${error.response.status} ${error.response.statusText}`);
            
            if (error.response.status === 401) {
                console.log('\n' + chalk.yellow('Authentication issue detected:'));
                console.log('  1. API key might be invalid');
                console.log('  2. API might not be enabled in n8n');
                console.log('\n' + chalk.bold('To fix:'));
                console.log('  1. Go to n8n: ' + chalk.cyan(process.env.N8N_BASE_URL));
                console.log('  2. Navigate to: Settings → API');
                console.log('  3. Enable API if disabled');
                console.log('  4. Create new API key');
                console.log('  5. Update .env file with new key');
            } else if (error.response.status === 404) {
                console.log('\n' + chalk.yellow('API endpoint not found'));
                console.log('  Your n8n version might not support the API');
                console.log('  Or the API path might be different');
            }
        } else {
            console.log(chalk.red('❌ API request failed'));
            console.log('Error:', error.message);
        }
    }
};

// Run tests
(async () => {
    const serverOk = await testBasicConnection();
    if (serverOk) {
        console.log('\n' + chalk.bold('Testing API Authentication:'));
        await testAPIConnection();
    }
    console.log('\n' + chalk.gray('─'.repeat(50)));
})();