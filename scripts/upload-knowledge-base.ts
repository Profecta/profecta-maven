/**
 * Knowledge Base Upload Script
 * Uploads initial documents and product management frameworks to Maven
 *
 * Usage: npx tsx scripts/upload-knowledge-base.ts
 */

import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const MAVEN_SUPABASE_URL = process.env.VITE_SUPABASE_MAVEN_URL;
const MAVEN_SERVICE_ROLE_KEY = process.env.SUPABASE_MAVEN_SERVICE_ROLE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!MAVEN_SUPABASE_URL || !MAVEN_SERVICE_ROLE_KEY || !OPENAI_API_KEY) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(MAVEN_SUPABASE_URL, MAVEN_SERVICE_ROLE_KEY);
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

interface Document {
  title: string;
  category: string;
  tags: string[];
  content: string;
  rag_context?: string;
}

// Initial knowledge base documents
const KNOWLEDGE_BASE: Document[] = [
  {
    title: 'RICE Prioritization Framework',
    category: 'prioritization',
    tags: ['framework', 'prioritization', 'product-strategy'],
    rag_context: 'Use when user asks about: feature prioritization, roadmap planning, deciding what to build next',
    content: `# RICE Prioritization Framework

The RICE framework helps product managers prioritize features and initiatives objectively.

## Components

### R - Reach
**Question**: How many people will this impact within a given time period?
- Measures: users per month/quarter
- Example: "This feature will reach 5,000 users per month"

### I - Impact
**Question**: How much will this move the needle for each person?
- Scale: Massive (3), High (2), Medium (1), Low (0.5), Minimal (0.25)
- Example: "This will have a High impact (2) on user engagement"

### C - Confidence
**Question**: How sure are we about our estimates?
- Scale: High (100%), Medium (80%), Low (50%)
- Example: "We have Medium confidence (80%) based on user research"

### E - Effort
**Question**: How much work will this take?
- Measures: person-months
- Example: "This will require 3 person-months of effort"

## Formula

**RICE Score = (Reach × Impact × Confidence) / Effort**

## Example Calculation

Feature: In-app messaging
- Reach: 10,000 users/month
- Impact: Medium (1)
- Confidence: High (100%)
- Effort: 2 person-months

RICE Score = (10,000 × 1 × 1.0) / 2 = **5,000**

## Best Practices

1. **Use consistent time periods** - Standardize reach to quarterly or monthly
2. **Be honest about confidence** - Don't inflate scores with false certainty
3. **Include all effort** - Design, development, testing, deployment, documentation
4. **Compare similar items** - Don't compare major initiatives with minor tweaks
5. **Revisit regularly** - Scores change as you learn more

## When to Use RICE

✅ **Good for:**
- Comparing features at similar scope
- Quarterly/annual roadmap planning
- Creating data-driven prioritization
- Aligning teams on priorities

❌ **Not ideal for:**
- Technical debt decisions (use different frameworks)
- Quick bug fixes (just fix them)
- Strategic bets (may have low RICE but high strategic value)
- Legal/compliance requirements (these are mandatory)

## Common Mistakes

1. **Sandbagging effort** - Teams inflate effort to lower scores of features they don't want
2. **Ignoring distribution** - High reach but only 1% actually use the feature
3. **Forgetting maintenance** - Effort should include ongoing costs
4. **Perfect precision illusion** - RICE is a guide, not absolute truth`
  },

  {
    title: 'OKR Framework (Objectives and Key Results)',
    category: 'goal-setting',
    tags: ['framework', 'okrs', 'goals', 'metrics'],
    rag_context: 'Use when user asks about: setting goals, team alignment, measuring success, quarterly planning',
    content: `# OKR Framework - Objectives and Key Results

OKRs help teams set ambitious goals and measure progress with specific outcomes.

## Structure

**Objective**: Qualitative, inspirational goal
**Key Results**: Quantitative measures of success (typically 3-5 per objective)

## Formula

**Objective** = What you want to achieve (qualitative, inspiring)
**Key Results** = How you'll measure success (quantitative, measurable)

## Example

**Objective**: Become the go-to platform for product managers

**Key Results**:
- KR1: Increase monthly active users from 10K to 25K
- KR2: Achieve 40% weekly active user rate (10K WAU)
- KR3: Reach 4.5+ star rating on product review sites with 100+ reviews
- KR4: Grow content engagement by 200% (measured by time on site)

## Writing Good Objectives

✅ **Good Objectives:**
- Inspirational and motivating
- Qualitative (not numeric)
- Time-bound (usually quarterly)
- Challenging but achievable
- Aligned with company mission

❌ **Bad Objectives:**
- "Increase revenue" (not inspirational)
- "Do our jobs better" (too vague)
- "Launch 5 features" (that's output, not outcome)

## Writing Good Key Results

✅ **Good Key Results:**
- Measurable (has a number)
- Ambitious (70% achievement is good)
- Outcome-focused (not activity-based)
- Verifiable (binary: did we hit it or not?)

❌ **Bad Key Results:**
- "Launch messaging feature" (output, not outcome)
- "Improve user experience" (not measurable)
- "Work on performance" (activity, not result)

## Scoring OKRs

- **0.0 - 0.3**: Red (failed)
- **0.4 - 0.6**: Yellow (made progress)
- **0.7 - 1.0**: Green (succeeded)
- **1.0+**: Overachieved (maybe goals weren't ambitious enough)

## OKR Cadence

- **Company OKRs**: Annual
- **Team OKRs**: Quarterly
- **Check-ins**: Weekly/bi-weekly
- **Retrospectives**: End of quarter

## Common Mistakes

1. **Too many OKRs** - Stick to 3-5 objectives max
2. **Sandbagging** - Setting easy goals to guarantee 100% achievement
3. **BAU goals** - Including business-as-usual work instead of stretch goals
4. **Lack of alignment** - Team OKRs don't ladder up to company OKRs
5. **Set and forget** - Not reviewing progress regularly`
  },

  {
    title: 'Jobs To Be Done (JTBD) Framework',
    category: 'user-research',
    tags: ['framework', 'jtbd', 'user-research', 'customer-needs'],
    rag_context: 'Use when user asks about: understanding user needs, customer research, feature discovery, why users choose products',
    content: `# Jobs To Be Done (JTBD) Framework

JTBD helps you understand why customers "hire" your product to accomplish a specific job.

## Core Concept

**"People don't want a quarter-inch drill, they want a quarter-inch hole."**

Customers don't buy products, they "hire" them to make progress in their lives.

## JTBD Statement Format

**When [situation], I want to [motivation], so I can [expected outcome].**

### Examples

- When **I'm running late for work**, I want to **grab breakfast quickly**, so I can **start my day energized without being late**.
- When **writing a product spec**, I want to **easily capture user stories**, so I can **ship features that solve real problems**.
- When **my team is blocked on priorities**, I want to **facilitate quick decision-making**, so I can **keep momentum and meet deadlines**.

## The JTBD Interview

Key questions to uncover jobs:

1. **Timeline**: "Tell me about the last time you [bought/used product]"
2. **First thought**: "When did you first realize you needed a solution?"
3. **Passive looking**: "What did you try before actively looking?"
4. **Active looking**: "Where did you go to find solutions?"
5. **Deciding moment**: "What made you choose this product?"
6. **Consumption**: "How do you use it now?"

## Types of Jobs

### Functional Jobs
What the user wants to accomplish
- *Example*: Send money to friends

### Emotional Jobs
How the user wants to feel
- *Example*: Feel confident I won't overspend

### Social Jobs
How the user wants to be perceived
- *Example*: Be seen as financially responsible

## Forces Diagram

### Push Forces (away from current solution)
- Frustrations with current approach
- New problems that arose
- Changed circumstances

### Pull Forces (toward new solution)
- Attraction to new product
- Better outcomes promised
- Improved experience

### Anxiety (resistance to new solution)
- Concerns about switching
- Fear of unknown
- Potential downsides

### Habit (resistance to change)
- Comfort with current solution
- Switching costs
- "Good enough" mindset

## Applying JTBD

1. **Feature prioritization**: Focus on jobs with high struggle
2. **Product positioning**: Message around the job, not features
3. **Competitive analysis**: Understand what jobs competitors serve
4. **Customer segmentation**: Group by job, not demographics

## JTBD vs User Stories

**User Story**: "As a product manager, I want to create roadmaps, so I can communicate plans"
**JTBD**: "When stakeholders ask about our direction, I want to quickly show our priorities, so I can align everyone and reduce interruptions"

JTBD focuses on the struggling moment and desired progress, not role-based features.`
  },

  {
    title: 'Product-Market Fit Metrics',
    category: 'metrics',
    tags: ['metrics', 'pmf', 'product-market-fit', 'analytics'],
    rag_context: 'Use when user asks about: measuring product-market fit, growth metrics, user engagement, retention',
    content: `# Product-Market Fit (PMF) Metrics

How to measure whether you've achieved product-market fit.

## Sean Ellis Test

**"How would you feel if you could no longer use [product]?"**

- Very disappointed: ___%
- Somewhat disappointed: ___%
- Not disappointed: ___%

✅ **PMF achieved if ≥40% say "very disappointed"**

## Leading Indicators of PMF

### 1. Retention Cohorts
**What to measure**: % of users who return each week/month

**Good PMF signals**:
- Retention curve flattens (not trending to zero)
- 30%+ of users active after 90 days
- Cohorts improve over time (newer cohorts retain better)

### 2. Net Promoter Score (NPS)
**Question**: "How likely are you to recommend [product] to a friend?" (0-10 scale)

**Calculation**:
- Promoters (9-10): % who gave 9-10
- Detractors (0-6): % who gave 0-6
- NPS = % Promoters - % Detractors

**PMF benchmark**: NPS > 50

### 3. Organic Growth Rate
**What to measure**: % of new users from word-of-mouth, not paid acquisition

**PMF signal**: >40% of users come from referrals/organic

### 4. Customer Health Score
Composite metric tracking:
- Product usage frequency
- Feature adoption breadth
- Support ticket rate
- Payment history (for paid products)

### 5. Time to Value (TTV)
How quickly users reach "aha moment"

**PMF signal**: TTV decreases over time as you improve onboarding

## Engagement Metrics

### DAU/MAU Ratio (Daily Active / Monthly Active Users)
- **Good**: >20% (1 in 5 monthly users comes daily)
- **Great**: >50% (highly sticky product)

### L7/L30 (Active in Last 7 days / Last 30 days)
- Similar to DAU/MAU but more stable
- **Good**: >25%

### Session Length & Frequency
- **Session length**: Time spent per visit
- **Session frequency**: # sessions per user per week
- Depends on product category

## Growth Metrics

### Viral Coefficient (K-factor)
**Formula**: K = (# invitations per user) × (% conversion rate)

**PMF signal**: K > 1 (exponential organic growth)

### Payback Period
Time to recover customer acquisition cost (CAC)

**PMF signal**: <12 months for B2B, <3 months for B2C

## Usage Depth Metrics

### Feature Adoption Rate
**Formula**: (# users using feature) / (# total active users)

**PMF signal**: Core features have >70% adoption

### Power User Curve
Distribution of user engagement

**PMF signal**: Smile curve (many power users, many casual users, few in middle)

## The Rahul Vohra Framework (Superhuman)

4-step process:

1. **Segment who loves your product** (Sean Ellis survey)
2. **Understand why they love it** (qualitative research)
3. **Build more of what they love** (double down on value)
4. **Reduce friction for everyone else** (expand PMF)

## Before PMF vs After PMF

### Before PMF
- Focus: Finding users who love product
- Metrics: Retention, engagement depth
- Growth: Manual, high-touch
- Team: Small, generalist

### After PMF
- Focus: Scaling what works
- Metrics: Growth, efficiency (CAC, LTV)
- Growth: Automated, scalable
- Team: Specialized, structured

## Common Mistakes

1. **Vanity metrics**: Total users instead of active users
2. **Premature scaling**: Spending on growth before PMF
3. **Ignoring retention**: Focusing only on acquisition
4. **Averaging across segments**: Some users love it, most don't
5. **Death spiral**: Pivoting too quickly when you're close to PMF`
  },

  {
    title: 'Product Strategy Canvas',
    category: 'strategy',
    tags: ['strategy', 'product-vision', 'planning'],
    rag_context: 'Use when user asks about: product strategy, vision, long-term planning, strategic direction',
    content: `# Product Strategy Canvas

A framework for articulating and aligning on product strategy.

## Components

### 1. Vision
**What**: The aspirational future state
**Example**: "Every product manager has an AI co-pilot that makes them 10x more effective"

### 2. Mission
**What**: Why the company exists
**Example**: "Empower product teams to build better products through AI-augmented decision-making"

### 3. Goals & Metrics
**What**: Measurable outcomes for success

**Example**:
- North Star Metric: Weekly active product managers
- Secondary: Time saved per user per week
- Business: ARR, retention rate, NPS

### 4. Target Customers
**What**: Specific segments to serve

**Example**:
- Primary: Mid-level PMs at B2B SaaS companies (50-500 employees)
- Secondary: Product leaders who need team analytics
- Tertiary: Aspiring PMs learning the craft

### 5. Problems to Solve
**What**: Key customer pain points

**Example**:
- "I spend 10+ hours/week on admin tasks instead of strategy"
- "I can't keep up with all the frameworks and best practices"
- "Prioritization discussions take forever and lack data"

### 6. Value Proposition
**What**: Unique benefit you provide

**Example**: "AI-powered product management that handles the busy work so you can focus on strategy and customer impact"

### 7. Strategic Pillars
**What**: 3-5 core themes that guide decisions

**Example**:
1. **AI-First Experience** - LLM-native, not bolted-on features
2. **Workflow Integration** - Meet users where they work (Slack, Jira, etc.)
3. **Learn & Grow** - Make PMs better at their craft over time
4. **Team Alignment** - Shared context and decision-making

### 8. Differentiation
**What**: How you're different from alternatives

**Example**:
- vs Generic AI tools: PM-specific, understands product context
- vs PM platforms: AI-native from ground up, not added feature
- vs Spreadsheets: Intelligent, learns from patterns, suggests next steps

### 9. Roadmap Themes
**What**: Major initiatives for next 12-18 months

**Example**:
- Q1-Q2: Foundation (roadmap + prioritization AI)
- Q3-Q4: Expansion (user research + analytics AI)
- Q5-Q6: Intelligence (predictive insights + recommendations)

## Using the Strategy Canvas

### When to Create One
- New product launch
- Pivot or major direction change
- Annual planning cycle
- Lack of team alignment

### How to Use It
1. **Draft alone** - PM creates initial version
2. **Refine with leadership** - Get executive buy-in
3. **Socialize with team** - Ensure everyone understands
4. **Revisit quarterly** - Update as you learn
5. **Reference in decisions** - "Does this align with our strategy?"

### Example Decision Filter

**Feature request**: "Can we add Gantt charts?"

**Strategy check**:
- ✅ Target customer: Yes (PMs need roadmap views)
- ❌ AI-First pillar: No (this is traditional PM tool feature)
- ❌ Differentiation: No (everyone has Gantt charts)
- ⚠️ Value prop: Maybe (saves time vs other tools?)

**Decision**: Deprioritize in favor of AI-powered timeline suggestions

## Strategy vs Tactics

### Strategy (Why & What)
- Target customers
- Problems to solve
- Differentiation
- Long-term direction

### Tactics (How & When)
- Specific features
- Launch plans
- Marketing campaigns
- Pricing changes

**Remember**: Strategy should be stable (revisited quarterly/annually). Tactics should be flexible (adjusted weekly/monthly).`
  },

  {
    title: 'Profecta.io - Product Overview',
    category: 'profecta',
    tags: ['profecta', 'product', 'platform'],
    rag_context: 'Use when user asks about: what is Profecta, Profecta features, Profecta platform, Profecta.io capabilities',
    content: `# Profecta.io - AI-Powered Product Management Platform

## What is Profecta?

Profecta.io is an AI-native product management platform designed to help product managers work smarter, not harder.

## Core Philosophy

**"Your AI Co-Pilot for Product Excellence"**

We believe product managers should spend their time on strategy, creativity, and customer impact—not administrative tasks and searching for best practices.

## Key Features

### 1. Maven - AI Product Advisor
Your personal product strategy consultant available 24/7.

**Capabilities**:
- Feature prioritization guidance (RICE, WSJF, ICE frameworks)
- User research analysis and synthesis
- Competitive analysis and market insights
- Product metrics interpretation
- Strategic planning support
- Best practice recommendations

**Use Cases**:
- "How should I prioritize these 10 features?"
- "What metrics should I track for a B2B SaaS product?"
- "How do I calculate product-market fit?"
- "What's the best way to gather user feedback?"

### 2. Skill Sprint - Daily PM Challenges
Micro-learning for continuous improvement.

**Features**:
- Daily product management challenges
- Real-world scenarios and case studies
- Instant AI feedback on responses
- Skill tracking across PM competencies
- Community leaderboards

**Skill Areas**:
- Product Strategy
- User Research
- Data Analysis
- Stakeholder Management
- Prioritization
- Go-to-Market

### 3. Process Architect - AI Workflow Builder
Build and manage product processes with AI assistance.

**Capabilities**:
- Template library (PRDs, user stories, roadmaps)
- Custom workflow creation
- Team collaboration features
- Integration with existing tools

### 4. Maven Copilot
Embedded AI assistance throughout the platform.

**Features**:
- Context-aware suggestions
- Smart autocomplete for documents
- Template recommendations
- Data-driven insights

## Platform Benefits

### For Individual PMs
- ✅ **Save 10+ hours/week** on research and admin tasks
- ✅ **Learn continuously** with daily challenges
- ✅ **Make better decisions** with AI-powered frameworks
- ✅ **Stay current** with latest PM best practices

### For Product Leaders
- ✅ **Team capability assessment** - Track skill development
- ✅ **Process standardization** - Shared templates and frameworks
- ✅ **Decision transparency** - See how teams prioritize
- ✅ **Onboarding acceleration** - New PMs productive faster

### For Organizations
- ✅ **Consistent quality** - Standardized product processes
- ✅ **Knowledge retention** - Organizational memory in AI
- ✅ **Cross-team alignment** - Shared context and language
- ✅ **Faster execution** - Less time deliberating, more time building

## Technology Stack

- **AI Models**: Claude 3.5 Sonnet (Anthropic), GPT-4o-mini (OpenAI)
- **Vector Search**: Supabase pgvector for semantic search
- **Frontend**: React + Vite + TypeScript
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **RAG Pipeline**: Custom-built knowledge retrieval system

## Pricing Tiers

### Free
- 1 Maven AI question/month
- 5 Skill Sprint challenges/month
- Basic templates

### Pro ($29/month)
- 200 Maven AI questions/month
- Unlimited Skill Sprint
- All templates & frameworks
- Priority support

### Team ($99/user/month)
- Unlimited Maven AI questions
- Team analytics & insights
- Custom templates
- Dedicated success manager
- SSO & advanced permissions

## Competitive Positioning

### vs Generic AI (ChatGPT, Claude)
- ✅ **PM-specific knowledge** - Trained on product frameworks
- ✅ **Context retention** - Remembers your product and conversations
- ✅ **Structured workflows** - Not just chat, integrated tools
- ✅ **Team collaboration** - Shared knowledge and decisions

### vs Traditional PM Tools (Jira, Productboard, Aha!)
- ✅ **AI-native** - Built around LLMs from ground up
- ✅ **Intelligence** - Learns patterns, suggests improvements
- ✅ **Flexibility** - Adapts to your process, not rigid structure
- ✅ **Learning** - Makes you better at the craft

### vs PM Learning Platforms (Reforge, Product School)
- ✅ **On-demand** - Get help exactly when you need it
- ✅ **Applied** - Real work, not just theory
- ✅ **Continuous** - Daily learning, not one-time course
- ✅ **Personalized** - AI adapts to your level and needs

## Roadmap Vision

### Current (2025 Q1-Q2)
- ✅ Maven AI advisor with RAG knowledge base
- ✅ Skill Sprint daily challenges
- ✅ Basic templates library

### Near-term (2025 Q3-Q4)
- User research synthesis AI
- Automated competitive analysis
- Product analytics interpretation
- Slack & Jira integrations

### Long-term (2026+)
- Predictive product insights
- Auto-generated PRDs from conversations
- AI-powered A/B test analysis
- Team skill gap analysis & recommendations

## Getting Started

1. **Sign up** at profecta.io
2. **Complete onboarding** (2-minute product context questionnaire)
3. **Ask Maven** your first product question
4. **Try Skill Sprint** with today's challenge
5. **Explore templates** for your next project

## Support

- **Documentation**: docs.profecta.io
- **Community**: community.profecta.io
- **Email**: support@profecta.io
- **Twitter**: @profecta_io`
  },

  {
    title: 'A/B Testing Best Practices',
    category: 'experimentation',
    tags: ['ab-testing', 'experimentation', 'data', 'metrics'],
    rag_context: 'Use when user asks about: running experiments, A/B tests, testing features, statistical significance, experiment design',
    content: `# A/B Testing Best Practices

## A/B Test Fundamentals

### What is A/B Testing?
Comparing two versions (A and B) to see which performs better on a specific metric.

**Control (A)**: Current version
**Variant (B)**: New version with one change

### When to A/B Test

✅ **Good candidates**:
- High-traffic features (need statistical significance)
- Reversible changes (can turn off if it fails)
- Measurable outcomes (clear success metric)
- Uncertain impact (could go either way)

❌ **Poor candidates**:
- Low-traffic features (takes forever to reach significance)
- Irreversible changes (major redesigns, migrations)
- Unmeasurable outcomes (brand perception, long-term effects)
- Obvious improvements (critical bug fixes, security updates)

## Designing Good Experiments

### 1. Hypothesis
**Format**: "If [change], then [metric] will [increase/decrease] because [reasoning]"

**Example**: "If we add social proof to checkout, then conversion rate will increase because users trust popular products more"

### 2. Success Metric (Primary)
One clear metric that defines success

**Example**: Conversion rate (% users who complete purchase)

### 3. Guardrail Metrics (Secondary)
Metrics to ensure you don't break other things

**Example**:
- Page load time (shouldn't increase)
- Cart abandonment rate (shouldn't increase)
- Average order value (shouldn't decrease)

### 4. Sample Size Calculation

**Required inputs**:
- Baseline conversion rate (current performance)
- Minimum detectable effect (smallest change you care about)
- Statistical significance level (usually 95%)
- Statistical power (usually 80%)

**Use calculator**: evan-miller.org/ab-testing/sample-size.html

### 5. Test Duration

**Minimum**: 1-2 weeks (to capture weekly patterns)
**Better**: Full business cycle (if relevant)

⚠️ Don't stop early just because you hit significance!

## Common Mistakes

### 1. Peeking Problem
**Mistake**: Checking results daily and stopping when p < 0.05
**Why bad**: Inflates false positive rate
**Solution**: Set duration upfront, only check at end

### 2. Multiple Testing
**Mistake**: Running 20 A/B tests at 95% confidence
**Why bad**: 1 out of 20 will be "significant" by chance
**Solution**: Bonferroni correction or lower significance threshold

### 3. SRM (Sample Ratio Mismatch)
**Mistake**: 50/50 split results in 52/48 split of users
**Why bad**: Indicates implementation bug or bias
**Solution**: Check split ratio before analyzing results

### 4. Novelty Effect
**Mistake**: New design performs better just because it's new
**Why bad**: Effect disappears after users get used to it
**Solution**: Run test for 2-4 weeks to let novelty wear off

### 5. Stopping Too Early
**Mistake**: Declare winner at 85% confidence to ship faster
**Why bad**: High chance result is random noise
**Solution**: Stick to 95% confidence, plan ahead for duration

## Statistical Significance

### What it means
"If there was actually no difference, there's only a 5% chance we'd see a result this extreme"

### What it doesn't mean
- ❌ "There's a 95% chance B is better than A"
- ❌ "The effect size is large enough to matter"
- ❌ "The result will replicate in the real world"

### P-value Guidelines
- p < 0.05: Statistically significant (95% confidence)
- p < 0.01: Highly significant (99% confidence)
- p > 0.05: Not significant (could be random)

## Interpreting Results

### Scenario 1: Clear Winner (p < 0.05, large effect)
✅ **Ship it** - B is meaningfully better than A

### Scenario 2: Significant but Small Effect (p < 0.05, tiny effect)
⚠️ **Consider trade-offs** - Is 0.1% improvement worth complexity?

### Scenario 3: Not Significant (p > 0.05)
🔄 **Options**:
- Keep A (current version wins by default)
- Run longer (if underpowered)
- Try bigger change (if effect too small to detect)

### Scenario 4: Significant Negative Effect (p < 0.05, B worse)
❌ **Don't ship** - You validated that the change hurts metrics

## Advanced Techniques

### Multi-variate Testing (MVT)
Test multiple changes simultaneously

**Example**: Test 2 headlines × 3 CTAs = 6 variations

**Caution**: Requires much larger sample size

### Sequential Testing
Check results at multiple points with adjusted significance levels

**Benefit**: Can stop early if effect is huge
**Caution**: More complex statistics required

### Holdout Groups
Keep 5-10% of users on control permanently

**Benefit**: Measure long-term impact
**Use case**: Cumulative changes (100+ A/B tests)

## Practical Example

**Test**: New onboarding flow

**Hypothesis**: "If we reduce signup from 5 steps to 3 steps, then signup completion will increase from 40% to 45% because users abandon when steps feel endless"

**Setup**:
- Control: Current 5-step flow (40% completion)
- Variant: New 3-step flow
- Sample size: 10,000 users per variant (use calculator)
- Duration: 2 weeks
- Primary metric: Signup completion rate
- Guardrail metrics: Time to complete, support tickets, account quality

**Results** (example):
- Control: 40.2% completion (4,020 / 10,000)
- Variant: 44.8% completion (4,480 / 10,000)
- Difference: +4.6 percentage points
- P-value: 0.002 (highly significant)
- Guardrails: All green

**Decision**: ✅ Ship variant B

## Reporting Results

### What to Include
1. Hypothesis (what you tested and why)
2. Methodology (setup, duration, sample size)
3. Results (metrics, statistical significance)
4. Guardrails (other metrics affected)
5. Decision (ship, iterate, or abandon)
6. Learnings (what did we learn?)

### Communication Tips
- Lead with the decision (ship or don't ship)
- Show confidence intervals, not just p-values
- Explain practical significance, not just statistical
- Include screenshots/visualizations
- Share learnings even from failed tests`
  }
];

async function createEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text.slice(0, 8000), // Truncate to avoid token limits
      encoding_format: 'float'
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('Error creating embedding:', error);
    throw error;
  }
}

async function uploadDocument(doc: Document): Promise<void> {
  console.log(`\n📄 Processing: ${doc.title}`);
  console.log(`   Category: ${doc.category}`);
  console.log(`   Tags: ${doc.tags.join(', ')}`);
  console.log(`   Content length: ${doc.content.length} chars`);

  try {
    // Create embedding for the document
    console.log('   🔮 Creating embedding...');
    const embedding = await createEmbedding(doc.content);
    console.log(`   ✅ Embedding created (${embedding.length} dimensions)`);

    // Insert document metadata
    console.log('   💾 Saving metadata...');
    const docId = `doc_${doc.title.toLowerCase().replace(/\s+/g, '_')}`;

    const { error: metadataError } = await supabase
      .from('document_metadata')
      .upsert({
        id: docId,
        title: doc.title,
        category: doc.category,
        tags: doc.tags,
        rag_context: doc.rag_context || null
      });

    if (metadataError) {
      console.log(`   ⚠️  Metadata error (might already exist): ${metadataError.message}`);
    } else {
      console.log('   ✅ Metadata saved');
    }

    // Insert document content with embedding
    console.log('   💾 Saving document with embedding...');
    const { error: docError } = await supabase
      .from('documents')
      .insert({
        content: doc.content,
        metadata: {
          title: doc.title,
          category: doc.category,
          tags: doc.tags,
          doc_id: docId
        },
        embedding: embedding
      });

    if (docError) {
      console.log(`   ❌ Document error: ${docError.message}`);
      throw docError;
    } else {
      console.log('   ✅ Document uploaded successfully!');
    }

  } catch (error) {
    console.error(`   💥 Failed to upload ${doc.title}:`, error);
    throw error;
  }
}

async function verifyUpload(): Promise<void> {
  console.log('\n' + '='.repeat(60));
  console.log('🔍 Verifying uploads...\n');

  try {
    // Count total documents
    const { count: docCount, error: docError } = await supabase
      .from('documents')
      .select('*', { count: 'exact', head: true });

    if (docError) {
      console.log('❌ Error counting documents:', docError.message);
    } else {
      console.log(`✅ Total documents in database: ${docCount}`);
    }

    // Count metadata entries
    const { count: metaCount, error: metaError } = await supabase
      .from('document_metadata')
      .select('*', { count: 'exact', head: true });

    if (metaError) {
      console.log('❌ Error counting metadata:', metaError.message);
    } else {
      console.log(`✅ Total metadata entries: ${metaCount}`);
    }

    // Test vector search
    console.log('\n🔍 Testing vector search...');
    const testQuery = 'How do I prioritize features?';
    console.log(`   Query: "${testQuery}"`);

    const queryEmbedding = await createEmbedding(testQuery);

    const { data: matches, error: searchError } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5,
      match_count: 3
    });

    if (searchError) {
      console.log('   ❌ Vector search error:', searchError.message);
    } else if (matches && matches.length > 0) {
      console.log(`   ✅ Found ${matches.length} relevant documents:`);
      matches.forEach((match: any, i: number) => {
        console.log(`      ${i + 1}. ${match.metadata?.title || 'Untitled'} (similarity: ${match.similarity?.toFixed(3)})`);
      });
    } else {
      console.log('   ⚠️  No matches found (this might be OK if threshold is too high)');
    }

  } catch (error) {
    console.error('💥 Verification failed:', error);
  }

  console.log('='.repeat(60) + '\n');
}

async function main() {
  console.log('🚀 Maven Knowledge Base Upload Script\n');
  console.log('📦 Documents to upload:', KNOWLEDGE_BASE.length);
  console.log('');

  let successCount = 0;
  let errorCount = 0;

  for (const doc of KNOWLEDGE_BASE) {
    try {
      await uploadDocument(doc);
      successCount++;

      // Rate limiting: wait 500ms between uploads to avoid API limits
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      errorCount++;
      console.error(`Failed to upload ${doc.title}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 Upload Summary:');
  console.log(`   ✅ Successful: ${successCount}`);
  console.log(`   ❌ Failed: ${errorCount}`);
  console.log(`   📋 Total: ${KNOWLEDGE_BASE.length}`);
  console.log('='.repeat(60));

  // Verify uploads
  await verifyUpload();

  console.log('\n✅ Knowledge base upload complete!');
  console.log('\n💡 Next steps:');
  console.log('   1. Test Maven chat with questions like:');
  console.log('      - "How should I prioritize features?"');
  console.log('      - "What is the RICE framework?"');
  console.log('      - "How do I measure product-market fit?"');
  console.log('   2. Monitor vector search quality');
  console.log('   3. Add more domain-specific documents\n');
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });
