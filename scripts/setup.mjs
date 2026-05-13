#!/usr/bin/env node

import { execSync } from 'child_process'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { createInterface } from 'readline'

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
})

const question = (query) => new Promise((resolve) => rl.question(query, resolve))

const colors = {
  cyan: (t) => `\x1b[36m${t}\x1b[0m`,
  green: (t) => `\x1b[32m${t}\x1b[0m`,
  yellow: (t) => `\x1b[33m${t}\x1b[0m`,
  red: (t) => `\x1b[31m${t}\x1b[0m`,
}

console.log(colors.cyan(`
╔══════════════════════════════════════════╗
║        SupportAI - Setup Wizard          ║
║   AI Customer Support Platform           ║
╚══════════════════════════════════════════╝
`))

async function main() {
  // Check Node.js version
  const nodeVersion = process.version
  console.log(`Node.js version: ${nodeVersion}`)

  // Check for .env file
  const envPath = join(process.cwd(), '.env')
  const envExamplePath = join(process.cwd(), '.env.example')

  if (!existsSync(envPath)) {
    console.log(colors.yellow('\nCreating .env file from .env.example...'))

    if (existsSync(envExamplePath)) {
      const envContent = readFileSync(envExamplePath, 'utf-8')
      writeFileSync(envPath, envContent)
      console.log(colors.green('.env file created!'))
    }
  }

  console.log(colors.yellow('\nPlease fill in your .env file with the following values:'))
  console.log(`
  1. ${colors.cyan('NEXT_PUBLIC_SUPABASE_URL')} - Your Supabase project URL
  2. ${colors.cyan('NEXT_PUBLIC_SUPABASE_ANON_KEY')} - Your Supabase anon key
  3. ${colors.cyan('SUPABASE_SERVICE_ROLE_KEY')} - Your Supabase service role key
  4. ${colors.cyan('OPENROUTER_API_KEY')} - Your OpenRouter API key
  `)

  const setupSupabase = await question(colors.yellow('Have you set up your Supabase project? (y/n): '))

  if (setupSupabase.toLowerCase() === 'n') {
    console.log(colors.cyan(`
To set up Supabase:
1. Go to https://supabase.com and create a project
2. Go to Project Settings > API to find your keys
3. Run the database/schema.sql in the SQL editor
4. Update your .env file with the credentials
    `))
  }

  console.log(colors.yellow('\nInstalling dependencies...'))
  try {
    execSync('npm install', { stdio: 'inherit', cwd: process.cwd() })
    console.log(colors.green('✓ Dependencies installed!'))
  } catch (e) {
    console.error(colors.red('Failed to install dependencies'), e.message)
  }

  console.log(colors.cyan(`
╔══════════════════════════════════════════╗
║           Setup Complete!                ║
╚══════════════════════════════════════════╝

Next steps:
1. ${colors.green('npm run dev')} - Start development server
2. ${colors.green('npm run build')} - Build for production
3. ${colors.green('npm run start')} - Start production server

Deploy to Vercel:
${colors.cyan('vercel deploy')}

Need help?
- Documentation: README.md
- Support: support@supportai.com
  `))

  rl.close()
}

main().catch(console.error)
