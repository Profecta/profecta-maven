import { OpenAIClient } from './openai-client';
import { AnthropicClient } from './anthropic-client';
import { PromptTemplates } from './prompts';
import { VectorSearchRAG } from '../rag/vector-search';

export interface AIRequest {
  type: 'strategy' | 'artifact' | 'evaluation' | 'scoring';
  context: string;
  userMessage: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  metadata?: {
    productContext?: string;
    artifactType?: string;
    scoringCriteria?: string[];
  };
}

export interface AIResponse {
  content: string;
  model: 'gpt-4o' | 'claude-3.5-sonnet';
  confidence: number;
  reasoning?: string;
  artifacts?: {
    type: string;
    content: string;
    metadata?: any;
  }[];
  suggestions?: string[];
}

export class AIOrchestrator {
  private openaiClient: OpenAIClient;
  private anthropicClient: AnthropicClient;
  private ragSystem: VectorSearchRAG;
  private prompts: PromptTemplates;

  constructor() {
    this.openaiClient = new OpenAIClient();
    this.anthropicClient = new AnthropicClient();
    this.ragSystem = new VectorSearchRAG();
    this.prompts = new PromptTemplates();
  }

  async processRequest(request: AIRequest): Promise<AIResponse> {
    try {
      console.log('🎯 [AI ORCHESTRATOR] Processing request:', request.type);

      // Enhanced RAG context retrieval
      const ragContext = await this.ragSystem.searchRelevantContext(
        request.userMessage,
        request.context,
        request.metadata?.productContext
      );

      // Intelligent model routing based on request type
      const selectedModel = this.selectOptimalModel(request);

      if (selectedModel === 'gpt-4o') {
        return await this.processWithOpenAI(request, ragContext);
      } else {
        return await this.processWithClaude(request, ragContext);
      }

    } catch (error) {
      console.error('❌ [AI ORCHESTRATOR] Error processing request:', error);
      throw new Error(`AI processing failed: ${error.message}`);
    }
  }

  private selectOptimalModel(request: AIRequest): 'gpt-4o' | 'claude-3.5-sonnet' {
    // Model selection logic based on task type
    switch (request.type) {
      case 'strategy':
        // GPT-4o excels at strategic reasoning and business analysis
        return 'gpt-4o';

      case 'artifact':
        // Claude excels at structured document generation
        return 'claude-3.5-sonnet';

      case 'evaluation':
        // GPT-4o for complex evaluation logic
        return 'gpt-4o';

      case 'scoring':
        // Claude for consistent scoring with detailed feedback
        return 'claude-3.5-sonnet';

      default:
        return 'gpt-4o';
    }
  }

  private async processWithOpenAI(
    request: AIRequest,
    ragContext: string
  ): Promise<AIResponse> {
    const systemPrompt = this.prompts.getSystemPrompt(request.type, 'openai');
    const enhancedUserMessage = this.prompts.enhanceUserMessage(
      request.userMessage,
      ragContext,
      request.context,
      request.metadata
    );

    const response = await this.openaiClient.generateResponse({
      systemPrompt,
      userMessage: enhancedUserMessage,
      conversationHistory: request.conversationHistory,
      temperature: this.getTemperatureForTask(request.type),
      maxTokens: this.getMaxTokensForTask(request.type)
    });

    return {
      content: response.content,
      model: 'gpt-4o',
      confidence: this.calculateConfidence(response, request.type),
      reasoning: response.reasoning,
      suggestions: this.extractSuggestions(response.content, request.type)
    };
  }

  private async processWithClaude(
    request: AIRequest,
    ragContext: string
  ): Promise<AIResponse> {
    const systemPrompt = this.prompts.getSystemPrompt(request.type, 'claude');
    const enhancedUserMessage = this.prompts.enhanceUserMessage(
      request.userMessage,
      ragContext,
      request.context,
      request.metadata
    );

    const response = await this.anthropicClient.generateResponse({
      systemPrompt,
      userMessage: enhancedUserMessage,
      conversationHistory: request.conversationHistory,
      temperature: this.getTemperatureForTask(request.type),
      maxTokens: this.getMaxTokensForTask(request.type)
    });

    return {
      content: response.content,
      model: 'claude-3.5-sonnet',
      confidence: this.calculateConfidence(response, request.type),
      artifacts: this.extractArtifacts(response.content, request.type),
      suggestions: this.extractSuggestions(response.content, request.type)
    };
  }

  private getTemperatureForTask(type: string): number {
    switch (type) {
      case 'strategy': return 0.7; // Balanced creativity for strategic thinking
      case 'artifact': return 0.3; // Lower for consistent document structure
      case 'evaluation': return 0.4; // Moderate for consistent evaluation
      case 'scoring': return 0.2; // Very low for consistent scoring
      default: return 0.5;
    }
  }

  private getMaxTokensForTask(type: string): number {
    switch (type) {
      case 'strategy': return 2000; // Strategic responses need depth
      case 'artifact': return 4000; // Artifacts can be lengthy documents
      case 'evaluation': return 1500; // Evaluations need detail but not excessive
      case 'scoring': return 1000; // Scoring responses should be concise
      default: return 2000;
    }
  }

  private calculateConfidence(response: any, type: string): number {
    // Simple confidence calculation based on response characteristics
    let confidence = 0.8; // Base confidence

    if (response.content && response.content.length > 100) confidence += 0.1;
    if (response.reasoning) confidence += 0.05;
    if (type === 'artifact' && response.content.includes('```')) confidence += 0.05;

    return Math.min(confidence, 1.0);
  }

  private extractArtifacts(content: string, type: string): any[] {
    const artifacts = [];

    if (type === 'artifact') {
      // Extract markdown code blocks as artifacts
      const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
      let match;

      while ((match = codeBlockRegex.exec(content)) !== null) {
        artifacts.push({
          type: match[1] || 'document',
          content: match[2].trim(),
          metadata: { generatedBy: 'claude-3.5-sonnet' }
        });
      }

      // Extract structured sections
      const sectionRegex = /## (.*?)\n([\s\S]*?)(?=\n## |$)/g;
      while ((match = sectionRegex.exec(content)) !== null) {
        artifacts.push({
          type: 'section',
          content: match[2].trim(),
          metadata: { title: match[1].trim(), generatedBy: 'claude-3.5-sonnet' }
        });
      }
    }

    return artifacts;
  }

  private extractSuggestions(content: string, type: string): string[] {
    const suggestions = [];

    // Extract bullet points as suggestions
    const bulletRegex = /^[•\-\*]\s*(.+)$/gm;
    let match;

    while ((match = bulletRegex.exec(content)) !== null) {
      suggestions.push(match[1].trim());
    }

    // Extract numbered suggestions
    const numberedRegex = /^\d+\.\s*(.+)$/gm;
    while ((match = numberedRegex.exec(content)) !== null) {
      suggestions.push(match[1].trim());
    }

    return suggestions.slice(0, 5); // Limit to top 5 suggestions
  }

  // Public method for Maven/Strategize integration
  async processMavenQuery(
    userMessage: string,
    context: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<AIResponse> {
    return this.processRequest({
      type: 'strategy',
      context,
      userMessage,
      conversationHistory,
      metadata: { productContext: 'maven-strategize' }
    });
  }

  // Public method for Implementation Mode artifact generation
  async generateImplementationArtifact(
    userMessage: string,
    context: string,
    artifactType: string
  ): Promise<AIResponse> {
    return this.processRequest({
      type: 'artifact',
      context,
      userMessage,
      metadata: {
        productContext: 'maven-implementation',
        artifactType
      }
    });
  }

  // Public method for Skill Sprints evaluation
  async evaluateSkillSprintResponse(
    question: string,
    userAnswer: string,
    context: string
  ): Promise<AIResponse> {
    return this.processRequest({
      type: 'evaluation',
      context,
      userMessage: `Question: ${question}\nUser Answer: ${userAnswer}`,
      metadata: { productContext: 'skill-sprints' }
    });
  }

  // Public method for Daily PM Challenge scoring
  async scoreDailyChallengeResponse(
    challenge: string,
    userResponse: string,
    scoringCriteria: string[]
  ): Promise<AIResponse> {
    return this.processRequest({
      type: 'scoring',
      context: challenge,
      userMessage: userResponse,
      metadata: {
        productContext: 'daily-challenge',
        scoringCriteria
      }
    });
  }
}