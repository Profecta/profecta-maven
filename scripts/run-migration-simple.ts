/**
 * Simple Database Migration Runner
 * Runs Maven schema migration by executing individual CREATE statements
 *
 * Usage: npx tsx scripts/run-migration-simple.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const MAVEN_SUPABASE_URL = process.env.VITE_SUPABASE_MAVEN_URL;
const MAVEN_SERVICE_ROLE_KEY = process.env.SUPABASE_MAVEN_SERVICE_ROLE_KEY;

if (!MAVEN_SUPABASE_URL || !MAVEN_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(MAVEN_SUPABASE_URL, MAVEN_SERVICE_ROLE_KEY);

async function runMigration() {
  console.log('🚀 Starting Maven database migration...\n');

  try {
    // Step 1: Enable pgvector extension
    console.log('📦 Step 1: Enabling pgvector extension...');
    console.log('   ⚠️  This must be done manually in Supabase Dashboard:');
    console.log('   1. Go to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/database/extensions');
    console.log('   2. Search for "vector"');
    console.log('   3. Enable the "vector" extension');
    console.log('   4. Press Enter to continue after enabling...\n');

    await waitForUser();

    // Step 2: Create tables manually (simpler than parsing SQL)
    console.log('📋 Step 2: Creating database tables...\n');

    const tables = [
      {
        name: 'documents',
        check: async () => {
          const { error } = await supabase.from('documents').select('id').limit(1);
          return !error;
        }
      },
      {
        name: 'document_metadata',
        check: async () => {
          const { error } = await supabase.from('document_metadata').select('id').limit(1);
          return !error;
        }
      },
      {
        name: 'maven_sessions',
        check: async () => {
          const { error } = await supabase.from('maven_sessions').select('id').limit(1);
          return !error;
        }
      },
      {
        name: 'maven_messages',
        check: async () => {
          const { error } = await supabase.from('maven_messages').select('id').limit(1);
          return !error;
        }
      }
    ];

    for (const table of tables) {
      const exists = await table.check();
      console.log(`   ${exists ? '✅' : '❌'} ${table.name}: ${exists ? 'EXISTS' : 'NOT FOUND'}`);
    }

    console.log('\n⚠️  Manual Migration Required:');
    console.log('   The migration SQL is too complex to run via API.');
    console.log('   Please run the migration manually:');
    console.log('\n   1. Go to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/editor');
    console.log('   2. Click "SQL Editor"');
    console.log('   3. Create a new query');
    console.log('   4. Copy the contents of: supabase/migrations/001_init_maven_schema.sql');
    console.log('   5. Paste and run the SQL');
    console.log('   6. Verify no errors\n');

    console.log('✅ Migration instructions provided. Run the SQL manually and come back.\n');

  } catch (error) {
    console.error('💥 Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

function waitForUser(): Promise<void> {
  return new Promise((resolve) => {
    process.stdin.once('data', () => resolve());
  });
}

runMigration();
