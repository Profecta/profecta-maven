import OpenAI from 'openai';

export interface OpenAIRequest {
  systemPrompt: string;
  userMessage: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface OpenAIResponse {
  content: string;
  reasoning?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export class OpenAIClient {
  private client: OpenAI;
  private defaultModel: string = 'gpt-4o';

  constructor() {
    // Try both environment variable names for compatibility
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured in environment variables');
    }

    this.client = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true // Note: In production, this should go through a backend
    });

    console.log('✅ [OPENAI CLIENT] Initialized successfully');
  }

  async generateResponse(request: OpenAIRequest): Promise<OpenAIResponse> {
    try {
      console.log('🚀 [OPENAI CLIENT] Generating response...');

      // Build conversation messages
      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        {
          role: 'system',
          content: request.systemPrompt
        }
      ];

      // Add conversation history if provided
      if (request.conversationHistory) {
        request.conversationHistory.forEach(msg => {
          messages.push({
            role: msg.role,
            content: msg.content
          });
        });
      }

      // Add current user message
      messages.push({
        role: 'user',
        content: request.userMessage
      });

      const completion = await this.client.chat.completions.create({
        model: request.model || this.defaultModel,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens || 2000,
        top_p: 0.9,
        frequency_penalty: 0.1,
        presence_penalty: 0.1
      });

      const content = completion.choices[0]?.message?.content || '';

      if (!content) {
        throw new Error('Empty response from OpenAI');
      }

      console.log('✅ [OPENAI CLIENT] Response generated successfully');

      return {
        content,
        reasoning: this.extractReasoning(content),
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0
        }
      };

    } catch (error) {
      console.error('❌ [OPENAI CLIENT] Error generating response:', error);
      throw new Error(`OpenAI request failed: ${error.message}`);
    }
  }

  private extractReasoning(content: string): string | undefined {
    // Look for reasoning sections in the response
    const reasoningPatterns = [
      /(?:Reasoning|Analysis|Thinking):\s*(.*?)(?:\n\n|\n[A-Z]|$)/s,
      /\*\*Reasoning\*\*:\s*(.*?)(?:\n\n|\n[A-Z]|$)/s,
      /\*\*Analysis\*\*:\s*(.*?)(?:\n\n|\n[A-Z]|$)/s
    ];

    for (const pattern of reasoningPatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return undefined;
  }

  // Specialized method for strategic reasoning tasks
  async generateStrategicResponse(
    context: string,
    userQuery: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<OpenAIResponse> {
    const systemPrompt = `You are a senior product management strategist with deep expertise in product strategy, market analysis, and business development.

Your role is to provide strategic insights and actionable recommendations for product management challenges. You excel at:
- Breaking down complex product problems into manageable components
- Analyzing market dynamics and competitive landscapes
- Identifying strategic opportunities and risks
- Providing data-driven recommendations
- Connecting business objectives with user needs

Context: ${context}

Guidelines:
- Provide strategic depth with practical actionability
- Support recommendations with reasoning
- Consider both short-term and long-term implications
- Address potential risks and mitigation strategies
- Use frameworks and methodologies where appropriate
- Keep responses focused and actionable`;

    return this.generateResponse({
      systemPrompt,
      userMessage: userQuery,
      conversationHistory,
      temperature: 0.7,
      maxTokens: 2000
    });
  }

  // Specialized method for evaluation tasks
  async generateEvaluationResponse(
    question: string,
    userAnswer: string,
    evaluationCriteria: string[]
  ): Promise<OpenAIResponse> {
    const systemPrompt = `You are an expert product management educator specializing in skill assessment and feedback.

Your role is to evaluate product management responses and provide constructive feedback. You excel at:
- Assessing strategic thinking and problem-solving approaches
- Identifying strengths and areas for improvement
- Providing specific, actionable feedback
- Recognizing different valid approaches to PM challenges
- Offering learning recommendations

Evaluation Criteria: ${evaluationCriteria.join(', ')}

Guidelines:
- Be fair and constructive in your evaluation
- Highlight both strengths and improvement areas
- Provide specific examples and suggestions
- Consider the context and complexity of the question
- Offer alternative approaches when appropriate
- Score based on strategic thinking, not just correctness`;

    const userMessage = `Question: ${question}

User's Answer: ${userAnswer}

Please evaluate this response and provide detailed feedback.`;

    return this.generateResponse({
      systemPrompt,
      userMessage,
      temperature: 0.4,
      maxTokens: 1500
    });
  }

  // Method to check API connectivity
  async testConnection(): Promise<boolean> {
    try {
      console.log('🔍 [OPENAI CLIENT] Testing connection...');

      const response = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: [{ role: 'user', content: 'Test connection. Respond with "OK".' }],
        max_tokens: 10,
        temperature: 0
      });

      const isConnected = response.choices[0]?.message?.content?.includes('OK') || false;

      if (isConnected) {
        console.log('✅ [OPENAI CLIENT] Connection test successful');
      } else {
        console.log('⚠️ [OPENAI CLIENT] Connection test returned unexpected response');
      }

      return isConnected;

    } catch (error) {
      console.error('❌ [OPENAI CLIENT] Connection test failed:', error);
      return false;
    }
  }

  // Method to get available models
  async getAvailableModels(): Promise<string[]> {
    try {
      const models = await this.client.models.list();
      return models.data
        .filter(model => model.id.includes('gpt'))
        .map(model => model.id)
        .sort();
    } catch (error) {
      console.error('❌ [OPENAI CLIENT] Error fetching models:', error);
      return [this.defaultModel];
    }
  }
}
  /**
   * Create embedding for RAG vector search
   * Uses text-embedding-3-small model (1536 dimensions)
   */
  async createEmbedding(text: string): Promise<number[]> {
    try {
      console.log('🔢 [OPENAI CLIENT] Creating embedding...');

      const response = await this.client.embeddings.create({
        model: 'text-embedding-3-small',
        input: text.slice(0, 8000), // Limit input length to prevent token overflow
        encoding_format: 'float'
      });

      const embedding = response.data[0]?.embedding;

      if (!embedding || embedding.length === 0) {
        throw new Error('Empty embedding returned from OpenAI');
      }

      console.log(`✅ [OPENAI CLIENT] Embedding created (${embedding.length} dimensions)`);

      return embedding;

    } catch (error) {
      console.error('❌ [OPENAI CLIENT] Error creating embedding:', error);
      throw new Error(`Embedding creation failed: ${error.message}`);
    }
  }

  /**
   * Create embeddings for multiple texts (batch processing)
   */
  async createEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      console.log(`🔢 [OPENAI CLIENT] Creating ${texts.length} embeddings...`);

      const response = await this.client.embeddings.create({
        model: 'text-embedding-3-small',
        input: texts.map(text => text.slice(0, 8000)),
        encoding_format: 'float'
      });

      const embeddings = response.data.map(item => item.embedding);

      console.log(`✅ [OPENAI CLIENT] Created ${embeddings.length} embeddings`);

      return embeddings;

    } catch (error) {
      console.error('❌ [OPENAI CLIENT] Error creating embeddings:', error);
      throw new Error(`Batch embedding creation failed: ${error.message}`);
    }
  }
}
