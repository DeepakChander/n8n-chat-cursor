import chalk from 'chalk';
import ora from 'ora';

export const logger = {
  success: (message: string) => console.log(chalk.green(`✅ ${message}`)),
  error: (message: string) => console.log(chalk.red(`❌ ${message}`)),
  info: (message: string) => console.log(chalk.blue(`ℹ️  ${message}`)),
  warning: (message: string) => console.log(chalk.yellow(`⚠️  ${message}`)),
  
  spinner: (text: string) => ora(text).start()
};