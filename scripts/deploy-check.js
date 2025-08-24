#!/usr/bin/env node

/**
 * Pre-deployment verification script
 * Ensures the app is ready for production deployment
 */

import { execSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(path, description) {
  if (existsSync(path)) {
    log(`✅ ${description}`, 'green');
    return true;
  } else {
    log(`❌ ${description} - Missing: ${path}`, 'red');
    return false;
  }
}

function runCommand(command, description) {
  try {
    log(`🔄 ${description}...`, 'blue');
    execSync(command, { stdio: 'pipe' });
    log(`✅ ${description}`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    console.error(error.stdout?.toString() || error.message);
    return false;
  }
}

async function main() {
  log('🍉 Watermelon Picker - Deployment Check', 'yellow');
  log('=====================================', 'yellow');

  let allChecks = true;

  // Check required files
  log('\n📁 Checking required files...', 'blue');
  allChecks &= checkFile('package.json', 'Package.json exists');
  allChecks &= checkFile('vite.config.ts', 'Vite config exists');
  allChecks &= checkFile('.github/workflows/deploy.yml', 'GitHub Actions workflow exists');
  allChecks &= checkFile('README.md', 'README.md exists');
  allChecks &= checkFile('LICENSE', 'LICENSE exists');

  // Check package.json configuration
  log('\n📦 Checking package.json configuration...', 'blue');
  try {
    const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
    
    if (packageJson.homepage) {
      log('✅ Homepage URL configured', 'green');
    } else {
      log('❌ Homepage URL not configured', 'red');
      allChecks = false;
    }

    if (packageJson.repository) {
      log('✅ Repository URL configured', 'green');
    } else {
      log('❌ Repository URL not configured', 'red');
      allChecks = false;
    }
  } catch (error) {
    log('❌ Failed to parse package.json', 'red');
    allChecks = false;
  }

  // Run tests
  log('\n🧪 Running tests...', 'blue');
  allChecks &= runCommand('npm test -- --run', 'Unit and integration tests');

  // Type checking
  log('\n🔍 Type checking...', 'blue');
  allChecks &= runCommand('npm run type-check', 'TypeScript type checking');

  // Linting
  log('\n🔧 Linting...', 'blue');
  allChecks &= runCommand('npm run lint', 'ESLint checks');

  // Build test
  log('\n🏗️  Testing build...', 'blue');
  allChecks &= runCommand('npm run build', 'Production build');

  // Check build output
  log('\n📂 Checking build output...', 'blue');
  allChecks &= checkFile('dist/index.html', 'Build output exists');
  allChecks &= checkFile('dist/assets', 'Assets directory exists');

  // Final result
  log('\n' + '='.repeat(40), 'yellow');
  if (allChecks) {
    log('🎉 All checks passed! Ready for deployment.', 'green');
    process.exit(0);
  } else {
    log('❌ Some checks failed. Please fix the issues before deploying.', 'red');
    process.exit(1);
  }
}

main().catch(error => {
  log(`❌ Deployment check failed: ${error.message}`, 'red');
  process.exit(1);
});