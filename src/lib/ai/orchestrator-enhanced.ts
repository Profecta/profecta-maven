import { OpenAIClient } from './openai-client';
import { AnthropicClient } from './anthropic-client';
import { VectorSearchRAG } from '../rag/vector-search';
import { mavenSupabase } from '../supabase-clients';
import mavenSystemPrompt from '../prompts/maven-system-prompt.md?raw';

export interface AIRequest {
  type: 'maven-chat' | 'strategy' | 'artifact' | 'evaluation' | 'scoring';
  context: string;
  userMessage: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  metadata?: {
    productContext?: string;
    artifactType?: string;
    scoringCriteria?: string[];
    sessionId?: string;
  };
}

export interface AIResponse {
  content: string;
  model: 'gpt-4o-mini' | 'claude-3-5-sonnet-20241022';
  confidence: number;
  reasoning?: string;
  artifacts?: {
    type: string;
    content: string;
    metadata?: any;
  }[];
  suggestions?: string[];
  sources?: Array<{
    title: string;
    excerpt: string;
    relevance: number;
  }>;
}

interface VectorSearchResult {
  content: string;
  metadata: {
    title?: string;
    source?: string;
    category?: string;
    relevanceScore: number;
  };
}

export class EnhancedAIOrchestrator {
  private openaiClient: OpenAIClient;
  private anthropicClient: AnthropicClient;
  private ragSystem: VectorSearchRAG;
  private mavenPrompt: string;

  constructor() {
    this.openaiClient = new OpenAIClient();
    this.anthropicClient = new AnthropicClient();
    this.ragSystem = new VectorSearchRAG();
    this.mavenPrompt = mavenSystemPrompt || this.getFallbackMavenPrompt();

    console.log('✅ [ENHANCED AI ORCHESTRATOR] Initialized with direct LLM integration');
  }

  /**
   * Main entry point for Maven chat queries
   * This replaces the n8n webhook entirely
   */
  async processMavenQuery(
    userMessage: string,
    context: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>,
    sessionId?: string
  ): Promise<AIResponse> {
    console.log('🔮 [MAVEN] Processing query with direct LLM integration');

    try {
      // Step 1: Retrieve relevant context from knowledge base via vector search
      const ragContext = await this.retrieveRAGContext(userMessage, context);

      // Step 2: Build enhanced system prompt with RAG context
      const systemPrompt = this.buildMavenSystemPrompt(ragContext);

      // Step 3: Format conversation history for context
      const formattedHistory = this.formatConversationHistory(conversationHistory);

      // Step 4: Select optimal model for Maven queries
      const useGPT = this.shouldUseGPTForQuery(userMessage);

      // Step 5: Generate response with selected LLM
      let response: AIResponse;

      if (useGPT) {
        response = await this.generateWithOpenAI(
          systemPrompt,
          userMessage,
          formattedHistory,
          ragContext
        );
      } else {
        response = await this.generateWithClaude(
          systemPrompt,
          userMessage,
          formattedHistory,
          ragContext
        );
      }

      // Step 6: Post-process response to ensure quality
      response = this.postProcessMavenResponse(response, ragContext);

      console.log('✅ [MAVEN] Query processed successfully:', {
        model: response.model,
        confidence: response.confidence,
        sourcesUsed: response.sources?.length || 0
      });

      return response;

    } catch (error) {
      console.error('❌ [MAVEN] Error processing query:', error);
      return this.getFallbackResponse(userMessage);
    }
  }

  /**
   * Retrieve relevant context from Supabase vector store
   */
  private async retrieveRAGContext(
    userMessage: string,
    context: string
  ): Promise<VectorSearchResult[]> {
    try {
      console.log('🔍 [RAG] Searching knowledge base...');

      // Use the VectorSearchRAG system to get relevant documents
      const searchResults = await this.ragSystem.searchRelevantContext(
        userMessage,
        '',
        context
      );

      // Also perform direct Supabase vector search for top-k results
      const vectorResults = await this.performDirectVectorSearch(userMessage, 5);

      console.log(`✅ [RAG] Retrieved ${vectorResults.length} relevant documents`);

      return vectorResults;

    } catch (error) {
      console.error('⚠️ [RAG] Vector search failed, using fallback:', error);
      return [];
    }
  }

  /**
   * Direct vector search using Supabase match_documents function
   */
  private async performDirectVectorSearch(
    query: string,
    limit: number = 5
  ): Promise<VectorSearchResult[]> {
    try {
      // First, get query embedding from OpenAI
      const embedding = await this.openaiClient.createEmbedding(query);

      // Then use Supabase's match_documents function
      const { data, error } = await mavenSupabase
        .rpc('match_documents', {
          query_embedding: embedding,
          match_count: limit,
          filter: {}
        });

      if (error) {
        console.error('⚠️ [RAG] Supabase vector search error:', error);
        return [];
      }

      return (data || []).map((doc: any) => ({
        content: doc.content,
        metadata: {
          title: doc.metadata?.title || 'Untitled',
          source: doc.metadata?.source || 'Knowledge Base',
          category: doc.metadata?.category || 'General',
          relevanceScore: doc.similarity || 0
        }
      }));

    } catch (error) {
      console.error('❌ [RAG] Direct vector search failed:', error);
      return [];
    }
  }

  /**
   * Build enhanced system prompt with RAG context
   */
  private buildMavenSystemPrompt(ragContext: VectorSearchResult[]): string {
    let prompt = this.mavenPrompt;

    // If we have RAG context, append it to the system prompt
    if (ragContext.length > 0) {
      prompt += '\n\n## Retrieved Knowledge Base Context\n\n';
      prompt += 'The following information was retrieved from the knowledge base and is relevant to the user\'s query:\n\n';

      ragContext.forEach((result, index) => {
        prompt += `### Source ${index + 1}: ${result.metadata.title}\n`;
        prompt += `**Relevance:** ${(result.metadata.relevanceScore * 100).toFixed(1)}%\n`;
        prompt += `**Category:** ${result.metadata.category}\n\n`;
        prompt += `${result.content}\n\n`;
        prompt += '---\n\n';
      });

      prompt += 'Use this retrieved context to provide accurate, evidence-based responses. Always cite sources using the format [Source: "Title"].\n';
    } else {
      prompt += '\n\n## Note: No specific knowledge base content was retrieved for this query. Provide general PM guidance if appropriate, or ask for clarification.\n';
    }

    return prompt;
  }

  /**
   * Format conversation history for LLM context
   */
  private formatConversationHistory(
    history?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Array<{ role: 'user' | 'assistant'; content: string }> {
    if (!history || history.length === 0) {
      return [];
    }

    // Keep last 10 messages for context (5 exchanges)
    return history.slice(-10);
  }

  /**
   * Determine if we should use GPT or Claude for this query
   */
  private shouldUseGPTForQuery(userMessage: string): boolean {
    const lowerMessage = userMessage.toLowerCase();

    // Use GPT for: metrics, data analysis, calculations, structured queries
    const gptKeywords = ['metric', 'calculate', 'data', 'analytics', 'kpi', 'number', 'score', 'rate'];
    if (gptKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return true;
    }

    // Use Claude for: strategy, writing, documents, frameworks
    const claudeKeywords = ['strategy', 'write', 'create', 'draft', 'document', 'prd', 'framework'];
    if (claudeKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return false;
    }

    // Default to GPT for general queries (faster, cheaper)
    return true;
  }

  /**
   * Generate response using OpenAI GPT
   */
  private async generateWithOpenAI(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
    ragContext: VectorSearchResult[]
  ): Promise<AIResponse> {
    console.log('🤖 [OPENAI] Generating response with GPT-4o-mini');

    const response = await this.openaiClient.generateResponse({
      systemPrompt,
      userMessage,
      conversationHistory,
      temperature: 0.7,
      maxTokens: 2000
    });

    return {
      content: response.content,
      model: 'gpt-4o-mini',
      confidence: this.calculateConfidence(response, ragContext.length),
      reasoning: response.reasoning,
      sources: ragContext.map(result => ({
        title: result.metadata.title || 'Untitled',
        excerpt: result.content.substring(0, 200) + '...',
        relevance: result.metadata.relevanceScore
      })),
      suggestions: this.extractActionItems(response.content)
    };
  }

  /**
   * Generate response using Anthropic Claude
   */
  private async generateWithClaude(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
    ragContext: VectorSearchResult[]
  ): Promise<AIResponse> {
    console.log('🤖 [CLAUDE] Generating response with Claude 3.5 Sonnet');

    const response = await this.anthropicClient.generateResponse({
      systemPrompt,
      userMessage,
      conversationHistory,
      temperature: 0.7,
      maxTokens: 2000
    });

    return {
      content: response.content,
      model: 'claude-3-5-sonnet-20241022',
      confidence: this.calculateConfidence(response, ragContext.length),
      artifacts: this.extractArtifacts(response.content),
      sources: ragContext.map(result => ({
        title: result.metadata.title || 'Untitled',
        excerpt: result.content.substring(0, 200) + '...',
        relevance: result.metadata.relevanceScore
      })),
      suggestions: this.extractActionItems(response.content)
    };
  }

  /**
   * Calculate confidence score based on response quality
   */
  private calculateConfidence(response: any, sourcesUsed: number): number {
    let confidence = 0.7; // Base confidence

    // Increase confidence if we used RAG sources
    if (sourcesUsed > 0) confidence += 0.15;
    if (sourcesUsed > 2) confidence += 0.05;

    // Increase confidence for longer, detailed responses
    if (response.content && response.content.length > 500) confidence += 0.05;
    if (response.content && response.content.length > 1000) confidence += 0.05;

    return Math.min(confidence, 1.0);
  }

  /**
   * Extract code blocks and structured artifacts from response
   */
  private extractArtifacts(content: string): any[] {
    const artifacts = [];

    // Extract markdown code blocks
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      artifacts.push({
        type: match[1] || 'text',
        content: match[2].trim(),
        metadata: { format: 'code_block' }
      });
    }

    return artifacts;
  }

  /**
   * Extract actionable items from response
   */
  private extractActionItems(content: string): string[] {
    const items = [];

    // Extract items starting with action verbs
    const actionRegex = /^(?:[-*•]|\d+\.)\s*([A-Z][^.!?]*[.!?])/gm;
    let match;

    while ((match = actionRegex.exec(content)) !== null) {
      items.push(match[1].trim());
    }

    return items.slice(0, 5);
  }

  /**
   * Post-process response to ensure quality and format
   */
  private postProcessMavenResponse(
    response: AIResponse,
    ragContext: VectorSearchResult[]
  ): AIResponse {
    // Ensure response has sources if RAG context was used
    if (ragContext.length > 0 && (!response.sources || response.sources.length === 0)) {
      response.sources = ragContext.map(result => ({
        title: result.metadata.title || 'Knowledge Base',
        excerpt: result.content.substring(0, 200) + '...',
        relevance: result.metadata.relevanceScore
      }));
    }

    // Clean up response content
    response.content = response.content.trim();

    return response;
  }

  /**
   * Fallback response when AI fails
   */
  private getFallbackResponse(userMessage: string): AIResponse {
    const lowerMessage = userMessage.toLowerCase();

    let content = "I'm experiencing technical difficulties processing your request right now. ";

    if (lowerMessage.includes('priorit')) {
      content += "For prioritization questions, I recommend exploring frameworks like RICE (Reach, Impact, Confidence, Effort) or KANO analysis. Please try your question again in a moment.";
    } else if (lowerMessage.includes('metric')) {
      content += "For metrics questions, consider frameworks like HEART (Happiness, Engagement, Adoption, Retention, Task Success) or AARRR (Acquisition, Activation, Retention, Revenue, Referral). Please try again shortly.";
    } else {
      content += "Please try rephrasing your question or ask again in a moment.";
    }

    return {
      content,
      model: 'gpt-4o-mini',
      confidence: 0.3,
      suggestions: ['Try again in a moment', 'Rephrase your question', 'Contact support if issue persists']
    };
  }

  /**
   * Fallback Maven system prompt if file load fails
   */
  private getFallbackMavenPrompt(): string {
    return `You are Profecta Maven, an AI product management strategist.

Your role is to provide expert guidance on:
- Product strategy and roadmapping
- Feature prioritization frameworks (RICE, KANO, etc.)
- Product metrics and analytics (HEART, AARRR, etc.)
- User research methodologies
- Stakeholder communication
- PRD and documentation creation

Always:
- Provide evidence-based recommendations
- Cite sources when using retrieved knowledge
- Offer step-by-step frameworks
- Note trade-offs when multiple approaches exist
- Be concise and actionable

Never:
- Fabricate data or sources
- Use marketing hyperbole
- Provide generic advice without context`;
  }

  // ===========================================================================
  // Legacy methods for backward compatibility
  // ===========================================================================

  async processRequest(request: AIRequest): Promise<AIResponse> {
    if (request.type === 'maven-chat') {
      return this.processMavenQuery(
        request.userMessage,
        request.context,
        request.conversationHistory,
        request.metadata?.sessionId
      );
    }

    // Handle other request types with basic RAG
    const ragContext = await this.retrieveRAGContext(
      request.userMessage,
      request.context
    );

    const systemPrompt = this.buildMavenSystemPrompt(ragContext);

    if (request.type === 'artifact' || request.type === 'scoring') {
      return this.generateWithClaude(
        systemPrompt,
        request.userMessage,
        request.conversationHistory || [],
        ragContext
      );
    } else {
      return this.generateWithOpenAI(
        systemPrompt,
        request.userMessage,
        request.conversationHistory || [],
        ragContext
      );
    }
  }
}
