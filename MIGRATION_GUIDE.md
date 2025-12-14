# Maven Database Migration Guide

## Step 1: Enable pgvector Extension

Before running the migration SQL, you need to enable the pgvector extension in Supabase.

### Instructions

1. **Go to Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/database/extensions

2. **Search for "vector"**
   - In the search box, type "vector"
   - Find the "vector" extension in the list

3. **Enable the Extension**
   - Click the toggle or "Enable" button next to "vector"
   - Wait for confirmation (green checkmark)

✅ **Verification**: You should see "vector" in the list of enabled extensions

---

## Step 2: Run the Migration SQL

Now that pgvector is enabled, run the main migration script.

### Instructions

1. **Go to SQL Editor**
   - Navigate to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/sql/new

2. **Copy the Migration SQL**
   - Open the file: `supabase/migrations/001_init_maven_schema.sql`
   - Copy ALL of its contents (Ctrl+A, then Ctrl+C)

3. **Paste into SQL Editor**
   - Paste the SQL into the Supabase SQL Editor (Ctrl+V)

4. **Run the Migration**
   - Click "Run" button (or press Ctrl+Enter)
   - Wait for execution to complete

5. **Check for Errors**
   - Look at the output panel at the bottom
   - ✅ Success: "Success. No rows returned"
   - ⚠️ Warnings about "already exists" are OK (safe to ignore)
   - ❌ Errors: Red error messages indicate problems

### Expected Output

```
Success. No rows returned
```

Or warnings like:

```
WARNING: relation "documents" already exists, skipping
WARNING: relation "maven_sessions" already exists, skipping
```

**These warnings are fine** - they just mean tables already exist from a previous run.

---

## Step 3: Verify Migration Success

After running the migration, verify that all tables were created correctly.

### Method 1: Check in Table Editor

1. Go to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/editor
2. You should see these tables in the left sidebar:
   - ✅ `documents`
   - ✅ `document_metadata`
   - ✅ `maven_sessions`
   - ✅ `maven_messages`
   - ✅ `chat_memory`
   - ✅ `knowledge_base`
   - ✅ `document_chunks`
   - ✅ `user_queries`

### Method 2: Run Verification SQL

In the SQL Editor, run this query:

```sql
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'documents',
    'document_metadata',
    'maven_sessions',
    'maven_messages',
    'chat_memory',
    'knowledge_base',
    'document_chunks',
    'user_queries'
  )
ORDER BY tablename;
```

**Expected output**: 8 rows showing all the table names

### Method 3: Test Vector Column

Run this to verify pgvector is working:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'documents'
  AND column_name = 'embedding';
```

**Expected output**:

| column_name | data_type |
|-------------|-----------|
| embedding   | USER-DEFINED |

If you see `USER-DEFINED`, pgvector is working correctly!

---

## Step 4: Test RPC Function

Verify that the `match_documents` function was created correctly.

### Run Test Query

```sql
-- This should return function info (not execute it)
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name = 'match_documents'
  AND routine_schema = 'public';
```

**Expected output**:

| routine_name    | routine_type |
|-----------------|--------------|
| match_documents | FUNCTION     |

---

## Troubleshooting

### Error: "type vector does not exist"

**Problem**: pgvector extension not enabled
**Solution**: Go back to Step 1 and enable the vector extension

### Error: "permission denied"

**Problem**: Not using service role key or RLS blocking
**Solution**: Run SQL as postgres user in Supabase SQL Editor (you're already authenticated)

### Error: "relation already exists"

**Problem**: Tables already created from previous run
**Solution**: This is a WARNING, not an error. Safe to ignore.

### Error: "syntax error at or near..."

**Problem**: SQL might have been truncated or modified
**Solution**: Re-copy the ENTIRE contents of `001_init_maven_schema.sql` and try again

---

## What the Migration Creates

### Tables

1. **documents** - Main vector store for RAG
   - Columns: id, content, metadata (JSONB), embedding (vector 1536), created_at
   - Indexes: IVFFlat on embedding for fast similarity search

2. **document_metadata** - Document categorization
   - Columns: id, title, category, tags (array), rag_context, created_at

3. **maven_sessions** - User conversation sessions
   - Columns: id, user_id, session_id, context, created_at, updated_at

4. **maven_messages** - Chat message history
   - Columns: id, session_id, role (user/assistant), content, metadata (JSONB), created_at

5. **chat_memory** - Legacy chat storage (for n8n compatibility)
   - Columns: id, session_id, type, ai/human, data (JSONB), created_at

6. **knowledge_base** - Structured knowledge entries
   - Columns: id, question, answer, category, tags (array), metadata, created_at

7. **document_chunks** - Document segmentation for RAG
   - Columns: id, document_id, chunk_index, content, metadata, embedding, created_at

8. **user_queries** - Query analytics
   - Columns: id, user_id, query, context, metadata, created_at

### Functions

1. **match_documents(query_embedding, match_threshold, match_count)**
   - Vector similarity search using pgvector
   - Returns most relevant documents for a query

2. **increment_question_usage(user_id_param)**
   - Increments monthly question counter (for usage limits)

3. **reset_monthly_usage()**
   - Resets all users' monthly counters (run via cron)

### Row Level Security (RLS)

All tables have RLS policies to ensure users can only access their own data.

---

## Next Steps

After successful migration:

1. ✅ Confirm all 8 tables exist
2. ✅ Confirm pgvector extension enabled
3. ✅ Confirm match_documents function exists
4. 🚀 **Proceed to Step 2**: Upload initial knowledge base

Run this command to upload product management frameworks:

```bash
npm run upload-kb
```

Or manually:

```bash
npx tsx scripts/upload-knowledge-base.ts
```

This will upload 7 initial documents covering:
- RICE Prioritization Framework
- OKR Framework
- Jobs To Be Done (JTBD)
- Product-Market Fit Metrics
- Product Strategy Canvas
- Profecta.io Overview
- A/B Testing Best Practices

---

## Manual Rollback (if needed)

If you need to completely remove the migration:

```sql
-- WARNING: This deletes ALL data!

DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS document_metadata CASCADE;
DROP TABLE IF EXISTS maven_sessions CASCADE;
DROP TABLE IF EXISTS maven_messages CASCADE;
DROP TABLE IF EXISTS chat_memory CASCADE;
DROP TABLE IF EXISTS knowledge_base CASCADE;
DROP TABLE IF EXISTS document_chunks CASCADE;
DROP TABLE IF EXISTS user_queries CASCADE;

DROP FUNCTION IF EXISTS match_documents;
DROP FUNCTION IF EXISTS increment_question_usage;
DROP FUNCTION IF EXISTS reset_monthly_usage;
```

Then re-run the migration from Step 1.

---

## Summary Checklist

- [ ] pgvector extension enabled
- [ ] Migration SQL executed without critical errors
- [ ] 8 tables created and visible in Table Editor
- [ ] `match_documents` function exists
- [ ] Ready to upload knowledge base

Once all checkboxes are ticked, you're ready to proceed! 🚀
