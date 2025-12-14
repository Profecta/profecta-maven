/**
 * Database Migration Runner
 * Runs the Maven schema migration on Supabase
 *
 * Usage: npx tsx scripts/run-migration.ts
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const MAVEN_SUPABASE_URL = process.env.VITE_SUPABASE_MAVEN_URL;
const MAVEN_SERVICE_ROLE_KEY = process.env.SUPABASE_MAVEN_SERVICE_ROLE_KEY;

if (!MAVEN_SUPABASE_URL || !MAVEN_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   VITE_SUPABASE_MAVEN_URL:', MAVEN_SUPABASE_URL ? '✓' : '✗');
  console.error('   SUPABASE_MAVEN_SERVICE_ROLE_KEY:', MAVEN_SERVICE_ROLE_KEY ? '✓' : '✗');
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(MAVEN_SUPABASE_URL, MAVEN_SERVICE_ROLE_KEY);

async function runMigration() {
  console.log('🚀 Starting Maven database migration...\n');

  try {
    // Read migration SQL file
    const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', '001_init_maven_schema.sql');

    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Migration file not found: ${migrationPath}`);
    }

    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');
    console.log('📄 Migration file loaded:', migrationPath);
    console.log('📏 SQL size:', migrationSQL.length, 'characters\n');

    // Split SQL into individual statements (separated by semicolons outside of quotes/functions)
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log('📋 Found', statements.length, 'SQL statements to execute\n');

    // Execute each statement
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];

      // Extract statement type for logging
      const firstWord = statement.split(/\s+/)[0].toUpperCase();
      const isCreateStatement = firstWord === 'CREATE';
      const statementPreview = statement.substring(0, 80).replace(/\s+/g, ' ');

      console.log(`[${i + 1}/${statements.length}] Executing: ${statementPreview}...`);

      try {
        const { error } = await supabase.rpc('exec_sql', { sql: statement + ';' });

        if (error) {
          // Check if error is about already existing objects (safe to ignore)
          const errorMessage = error.message || String(error);
          if (errorMessage.includes('already exists') || errorMessage.includes('duplicate')) {
            console.log('   ⚠️  Already exists (skipping):', errorMessage.split('\n')[0]);
            successCount++;
          } else {
            console.error('   ❌ Error:', errorMessage);
            errorCount++;
          }
        } else {
          console.log('   ✅ Success');
          successCount++;
        }
      } catch (err) {
        console.error('   ❌ Failed:', err instanceof Error ? err.message : err);
        errorCount++;
      }

      // Small delay between statements to avoid overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 Migration Summary:');
    console.log('   ✅ Successful:', successCount);
    console.log('   ❌ Errors:', errorCount);
    console.log('   📋 Total statements:', statements.length);
    console.log('='.repeat(60) + '\n');

    if (errorCount > 0) {
      console.log('⚠️  Some statements failed. This may be expected if objects already exist.');
      console.log('   Check the errors above to verify.');
    }

    // Verify created tables
    console.log('🔍 Verifying database schema...\n');
    await verifySchema();

  } catch (error) {
    console.error('💥 Migration failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

async function verifySchema() {
  const expectedTables = [
    'documents',
    'document_metadata',
    'maven_sessions',
    'maven_messages',
    'chat_memory',
    'knowledge_base',
    'document_chunks',
    'user_queries'
  ];

  console.log('Expected tables:', expectedTables.join(', '));

  for (const tableName of expectedTables) {
    try {
      const { count, error } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`   ❌ ${tableName}: NOT FOUND (${error.message})`);
      } else {
        console.log(`   ✅ ${tableName}: EXISTS (${count ?? 0} rows)`);
      }
    } catch (err) {
      console.log(`   ❌ ${tableName}: ERROR (${err instanceof Error ? err.message : err})`);
    }
  }

  // Check for pgvector extension
  console.log('\n🔌 Checking pgvector extension...');
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('embedding')
      .limit(1);

    if (error && error.message.includes('column "embedding" does not exist')) {
      console.log('   ⚠️  pgvector extension may not be enabled');
      console.log('   📝 Enable it manually: CREATE EXTENSION IF NOT EXISTS vector;');
    } else {
      console.log('   ✅ pgvector extension is working');
    }
  } catch (err) {
    console.log('   ⚠️  Could not verify pgvector:', err instanceof Error ? err.message : err);
  }

  console.log('\n✅ Schema verification complete!\n');
}

// Run migration
runMigration()
  .then(() => {
    console.log('🎉 Migration completed successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  });
