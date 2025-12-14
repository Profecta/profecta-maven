# Maven Setup Instructions

Complete guide to get Maven RAG system running with direct LLM integration (no n8n required).

---

## Overview

You're setting up:
1. ✅ **Database**: PostgreSQL with pgvector for semantic search
2. ✅ **Knowledge Base**: 7 product management frameworks and guides
3. ✅ **AI Integration**: Direct OpenAI + Anthropic API calls (zero external dependencies)

---

## Prerequisites

Before starting, ensure you have:

- ✅ Supabase account (Maven project: `hsmamhrmbloplqrhjbwz`)
- ✅ OpenAI API key (you'll rotate this per security guide)
- ✅ Anthropic API key (you'll rotate this per security guide)
- ✅ Node.js installed (v18+)
- ✅ Project dependencies installed (`npm install`)

---

## Step-by-Step Setup

### Step 1: Secure Your API Keys 🔐

**IMPORTANT**: Before proceeding, rotate all exposed API keys.

1. Follow instructions in [SECURITY_WARNING.md](./SECURITY_WARNING.md)
2. Generate new OpenAI API key at: https://platform.openai.com/api-keys
3. Generate new Anthropic API key at: https://console.anthropic.com/settings/keys
4. Update `.env.local` with new keys (DO NOT commit this file)

✅ **Checkpoint**: Verify `.env.local` is listed in `.gitignore`

---

### Step 2: Run Database Migration 🗄️

The migration creates 8 tables and enables pgvector for semantic search.

#### Option A: Automated (Recommended)

Follow the comprehensive guide: [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)

**Summary**:
1. Enable pgvector extension in Supabase Dashboard
2. Copy contents of `supabase/migrations/001_init_maven_schema.sql`
3. Paste into Supabase SQL Editor and run
4. Verify all tables created

#### Option B: Quick Steps

1. **Enable pgvector**:
   - Go to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/database/extensions
   - Search "vector" → Enable

2. **Run migration SQL**:
   - Go to: https://supabase.com/dashboard/project/hsmamhrmbloplqrhjbwz/sql/new
   - Copy all contents from `supabase/migrations/001_init_maven_schema.sql`
   - Paste and click "Run"

3. **Verify success**:
   ```sql
   SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
   ```
   Should show: `chat_memory`, `document_chunks`, `document_metadata`, `documents`, `knowledge_base`, `maven_messages`, `maven_sessions`, `user_queries`

✅ **Checkpoint**: All 8 tables exist in Supabase

---

### Step 3: Upload Knowledge Base 📚

Upload initial product management frameworks to enable RAG.

#### Run Upload Script

```bash
npm run upload-kb
```

Or manually:

```bash
npx tsx scripts/upload-knowledge-base.ts
```

#### What Gets Uploaded

The script uploads **7 comprehensive documents** (~15,000 words total):

1. **RICE Prioritization Framework** (1,800 words)
   - How to score features: Reach × Impact × Confidence / Effort
   - Best practices, examples, common mistakes

2. **OKR Framework** (1,500 words)
   - Setting objectives and key results
   - Writing good OKRs, scoring guidelines

3. **Jobs To Be Done (JTBD)** (1,400 words)
   - Understanding customer motivations
   - JTBD interviews, forces diagram

4. **Product-Market Fit Metrics** (2,200 words)
   - Sean Ellis test, retention cohorts, NPS
   - Leading indicators, growth metrics

5. **Product Strategy Canvas** (1,600 words)
   - Vision, mission, goals, target customers
   - Value proposition, strategic pillars

6. **Profecta.io Product Overview** (2,000 words)
   - Platform capabilities, features, pricing
   - Competitive positioning, roadmap

7. **A/B Testing Best Practices** (2,500 words)
   - Experiment design, statistical significance
   - Common mistakes, interpreting results

#### Expected Output

```
🚀 Maven Knowledge Base Upload Script

📦 Documents to upload: 7

📄 Processing: RICE Prioritization Framework
   Category: prioritization
   Tags: framework, prioritization, product-strategy
   Content length: 3245 chars
   🔮 Creating embedding...
   ✅ Embedding created (1536 dimensions)
   💾 Saving metadata...
   ✅ Metadata saved
   💾 Saving document with embedding...
   ✅ Document uploaded successfully!

[... 6 more documents ...]

📊 Upload Summary:
   ✅ Successful: 7
   ❌ Failed: 0
   📋 Total: 7

🔍 Verifying uploads...
✅ Total documents in database: 7
✅ Total metadata entries: 7

🔍 Testing vector search...
   Query: "How do I prioritize features?"
   ✅ Found 3 relevant documents:
      1. RICE Prioritization Framework (similarity: 0.847)
      2. Product Strategy Canvas (similarity: 0.782)
      3. OKR Framework (similarity: 0.756)

✅ Knowledge base upload complete!
```

✅ **Checkpoint**: 7 documents uploaded, vector search working

---

### Step 4: Test the System 🧪

Verify end-to-end functionality.

#### Test 1: Database Connection

Open browser console on your app and run:

```javascript
import { mavenSupabase } from './lib/supabase-clients';

const { data, error } = await mavenSupabase
  .from('documents')
  .select('count');

console.log('Documents:', data, 'Error:', error);
// Should show: Documents: [...] Error: null
```

#### Test 2: Vector Search

```javascript
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: import.meta.env.VITE_OPENAI_API_KEY });
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_MAVEN_URL,
  import.meta.env.VITE_SUPABASE_MAVEN_ANON_KEY
);

// Create query embedding
const response = await openai.embeddings.create({
  model: 'text-embedding-3-small',
  input: 'How do I measure product-market fit?'
});
const embedding = response.data[0].embedding;

// Search for relevant documents
const { data: matches } = await supabase.rpc('match_documents', {
  query_embedding: embedding,
  match_threshold: 0.5,
  match_count: 3
});

console.log('Matches:', matches);
// Should return 3 relevant documents
```

#### Test 3: Maven Chat Integration

Test the full Maven chat flow:

```javascript
import { SupabaseMavenAPI } from './utils/supabase-maven-api';

// Initialize
await SupabaseMavenAPI.initializeUser('test_user_123');
const sessionId = await SupabaseMavenAPI.getOrCreateSession('chat');

// Ask question
const response = await SupabaseMavenAPI.callRAGAgent(
  'How should I prioritize features for my product roadmap?',
  sessionId,
  'maven-strategize'
);

console.log('Maven Response:', response.reply);
// Should include RICE framework context from knowledge base
```

✅ **Checkpoint**: All tests pass without errors

---

### Step 5: Verify RAG Quality 📊

Test that Maven is using the knowledge base correctly.

#### Test Queries

Try these in Maven chat:

1. **Prioritization**:
   - "How should I prioritize features?"
   - Expected: Mentions RICE framework (Reach × Impact × Confidence / Effort)

2. **Metrics**:
   - "How do I know if I have product-market fit?"
   - Expected: Mentions Sean Ellis test (40% "very disappointed")

3. **Strategy**:
   - "What is the Jobs To Be Done framework?"
   - Expected: Explains JTBD with format "When [situation], I want to [motivation]..."

4. **Profecta-specific**:
   - "What is Profecta.io?"
   - Expected: Describes Profecta as AI-powered PM platform

#### Quality Indicators

✅ **Good RAG**:
- Cites specific frameworks by name
- Includes numbers/formulas from knowledge base
- Provides relevant examples from documents
- Stays focused on product management domain

❌ **Poor RAG**:
- Generic advice not from knowledge base
- No specific framework names mentioned
- Contradicts uploaded documents
- Hallucinates facts not in knowledge base

---

## Troubleshooting

### Issue: "Type vector does not exist"

**Cause**: pgvector extension not enabled
**Fix**: Go to Supabase Dashboard → Database → Extensions → Enable "vector"

### Issue: "Table documents does not exist"

**Cause**: Migration not run successfully
**Fix**: Re-run migration SQL from `supabase/migrations/001_init_maven_schema.sql`

### Issue: "No matches found" in vector search

**Cause**: No documents uploaded or threshold too high
**Fix**:
1. Check documents exist: `SELECT count(*) FROM documents;`
2. Lower threshold in search from 0.7 to 0.5

### Issue: "OpenAI API key invalid"

**Cause**: API key not set or incorrect in `.env.local`
**Fix**:
1. Verify key in `.env.local`: `OPENAI_API_KEY=sk-proj-...`
2. Check key works: `curl https://api.openai.com/v1/models -H "Authorization: Bearer $OPENAI_API_KEY"`

### Issue: Upload script fails with rate limit

**Cause**: Too many embedding API calls too quickly
**Fix**: Script already includes 500ms delay between uploads. If still failing, increase delay in `scripts/upload-knowledge-base.ts`

---

## Adding More Documents

To expand the knowledge base with your own content:

### Method 1: Use Upload Script

1. Edit `scripts/upload-knowledge-base.ts`
2. Add new document to `KNOWLEDGE_BASE` array:

```typescript
{
  title: 'Your Framework Name',
  category: 'your-category',
  tags: ['tag1', 'tag2'],
  rag_context: 'Use when user asks about: X, Y, Z',
  content: `
# Your Framework

Content here in markdown format...
`
}
```

3. Run: `npm run upload-kb`

### Method 2: Direct Database Insert

```typescript
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

const supabase = createClient(MAVEN_URL, MAVEN_KEY);
const openai = new OpenAI({ apiKey: OPENAI_KEY });

// Create embedding
const response = await openai.embeddings.create({
  model: 'text-embedding-3-small',
  input: 'Your document content here...'
});
const embedding = response.data[0].embedding;

// Insert document
await supabase.from('documents').insert({
  content: 'Your document content',
  metadata: { title: 'Your Title', category: 'category' },
  embedding: embedding
});
```

---

## Performance Optimization

### Vector Search Tuning

Adjust search parameters in `src/lib/ai/orchestrator-enhanced.ts`:

```typescript
// Current settings
const { data: matches } = await supabase.rpc('match_documents', {
  query_embedding: embedding,
  match_threshold: 0.7,  // Lower = more results (0.5-0.8 recommended)
  match_count: 5         // Increase for more context (3-10 recommended)
});
```

### Index Optimization

For large knowledge bases (1000+ documents), update index parameters:

```sql
-- In migration SQL, adjust lists parameter
CREATE INDEX documents_embedding_idx ON documents
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);  -- Increase to 200-500 for larger datasets
```

---

## Maintenance

### Monthly Tasks

1. **Monitor usage**: Check `user_queries` table for popular topics
2. **Update knowledge**: Add new frameworks as PM best practices evolve
3. **Review quality**: Spot-check Maven responses for accuracy
4. **Rotate keys**: Update API keys quarterly (security best practice)

### Reset Monthly Usage Counters

Run this in Supabase SQL Editor on the 1st of each month:

```sql
SELECT reset_monthly_usage();
```

Or set up a cron job in Supabase:
- Go to Database → Cron Jobs
- Add new job: `SELECT reset_monthly_usage();`
- Schedule: `0 0 1 * *` (midnight on 1st of month)

---

## Success Checklist

- [ ] API keys rotated and secured
- [ ] pgvector extension enabled in Supabase
- [ ] Migration SQL executed successfully
- [ ] All 8 tables exist in database
- [ ] Knowledge base uploaded (7 documents)
- [ ] Vector search returns relevant results
- [ ] Maven chat responds with framework knowledge
- [ ] RAG citations include document titles
- [ ] No errors in browser console

Once all checkboxes are ✅, your Maven RAG system is fully operational! 🎉

---

## Next Steps

1. **Deploy to production**: See [N8N_ELIMINATION_COMPLETE.md](./N8N_ELIMINATION_COMPLETE.md) for deployment guide
2. **Add more content**: Upload domain-specific knowledge for your product
3. **Monitor usage**: Track which frameworks users ask about most
4. **Iterate**: Improve responses based on user feedback

---

## Support

- **Documentation**: See all `*.md` files in project root
- **Migration Issues**: [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)
- **Security Concerns**: [SECURITY_WARNING.md](./SECURITY_WARNING.md)
- **Architecture Details**: [MAVEN_AUDIT_REPORT.md](./MAVEN_AUDIT_REPORT.md)
