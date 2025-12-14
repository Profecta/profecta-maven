import Anthropic from '@anthropic-ai/sdk';

export interface AnthropicRequest {
  systemPrompt: string;
  userMessage: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface AnthropicResponse {
  content: string;
  reasoning?: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export class AnthropicClient {
  private client: Anthropic;
  private defaultModel: string = 'claude-3-5-sonnet-20241022';

  constructor() {
    // Try both environment variable names for compatibility
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY || import.meta.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not configured in environment variables');
    }

    this.client = new Anthropic({
      apiKey,
      dangerouslyAllowBrowser: true // Note: In production, this should go through a backend
    });

    console.log('✅ [ANTHROPIC CLIENT] Initialized successfully');
  }

  async generateResponse(request: AnthropicRequest): Promise<AnthropicResponse> {
    try {
      console.log('🚀 [ANTHROPIC CLIENT] Generating response...');

      // Build conversation messages
      const messages: Anthropic.MessageParam[] = [];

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

      const response = await this.client.messages.create({
        model: request.model || this.defaultModel,
        system: request.systemPrompt,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens || 2000
      });

      const content = response.content[0]?.type === 'text' ? response.content[0].text : '';

      if (!content) {
        throw new Error('Empty response from Anthropic');
      }

      console.log('✅ [ANTHROPIC CLIENT] Response generated successfully');

      return {
        content,
        reasoning: this.extractReasoning(content),
        usage: {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens
        }
      };

    } catch (error) {
      console.error('❌ [ANTHROPIC CLIENT] Error generating response:', error);
      throw new Error(`Anthropic request failed: ${error.message}`);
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

  // Specialized method for artifact generation
  async generateArtifactResponse(
    artifactType: string,
    context: string,
    requirements: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<AnthropicResponse> {
    const systemPrompt = `You are a senior product management consultant specializing in creating structured product artifacts and documentation.

Your role is to generate high-quality, professional product management documents. You excel at:
- Creating comprehensive PRDs (Product Requirements Documents)
- Writing detailed user stories with acceptance criteria
- Developing go-to-market strategies and plans
- Building feature specifications and technical requirements
- Crafting stakeholder communications and presentations
- Producing market analysis and competitive research documents

Artifact Type: ${artifactType}
Context: ${context}

Guidelines for ${artifactType}:
- Use professional, clear language appropriate for stakeholder consumption
- Include relevant sections and standard formatting for this document type
- Provide specific, actionable details rather than generic content
- Consider both business and technical perspectives
- Include measurable criteria and success metrics where appropriate
- Structure content logically with clear headings and sections
- Use markdown formatting for readability
- Focus on practical implementation details

Output Format:
- Begin with a brief summary
- Organize content with clear section headers
- Use bullet points, numbered lists, and tables where appropriate
- Include code blocks for technical specifications
- End with next steps or recommendations`;

    return this.generateResponse({
      systemPrompt,
      userMessage: requirements,
      conversationHistory,
      temperature: 0.3,
      maxTokens: 4000
    });
  }

  // Specialized method for scoring and feedback
  async generateScoringResponse(
    challenge: string,
    userResponse: string,
    scoringCriteria: string[]
  ): Promise<AnthropicResponse> {
    const systemPrompt = `You are an expert product management assessor with extensive experience in evaluating PM skills and providing developmental feedback.

Your role is to score product management responses and provide detailed, constructive feedback. You excel at:
- Evaluating strategic thinking and problem-solving approaches
- Assessing business acumen and market understanding
- Reviewing technical comprehension and implementation planning
- Providing specific, actionable improvement recommendations
- Recognizing multiple valid approaches to PM challenges
- Offering balanced feedback that encourages growth

Scoring Criteria: ${scoringCriteria.join(', ')}

Scoring Guidelines:
- Use a 0-100 point scale
- Provide detailed justification for the score
- Highlight specific strengths demonstrated
- Identify clear areas for improvement
- Suggest concrete next steps for skill development
- Consider the complexity and context of the challenge
- Be fair but constructively critical
- Acknowledge different valid approaches

Response Format:
**Score: [0-100]**

**Strengths:**
- [Specific strengths demonstrated]

**Areas for Improvement:**
- [Specific areas needing development]

**Detailed Feedback:**
[Comprehensive analysis and recommendations]

**Suggestions for Growth:**
- [Actionable next steps]`;

    const userMessage = `Challenge: ${challenge}

User's Response: ${userResponse}

Please provide a comprehensive score and feedback for this response.`;

    return this.generateResponse({
      systemPrompt,
      userMessage,
      temperature: 0.2,
      maxTokens: 1000
    });
  }

  // Method to test API connectivity
  async testConnection(): Promise<boolean> {
    try {
      console.log('🔍 [ANTHROPIC CLIENT] Testing connection...');

      const response = await this.client.messages.create({
        model: this.defaultModel,
        system: 'You are a helpful assistant.',
        messages: [{ role: 'user', content: 'Test connection. Respond with "OK".' }],
        max_tokens: 10,
        temperature: 0
      });

      const content = response.content[0]?.type === 'text' ? response.content[0].text : '';
      const isConnected = content.includes('OK');

      if (isConnected) {
        console.log('✅ [ANTHROPIC CLIENT] Connection test successful');
      } else {
        console.log('⚠️ [ANTHROPIC CLIENT] Connection test returned unexpected response');
      }

      return isConnected;

    } catch (error) {
      console.error('❌ [ANTHROPIC CLIENT] Connection test failed:', error);
      return false;
    }
  }

  // Method to check model availability
  getAvailableModels(): string[] {
    return [
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307'
    ];
  }

  // Method to validate API key format
  static validateApiKey(apiKey: string): boolean {
    // Anthropic API keys typically start with 'sk-ant-'
    return typeof apiKey === 'string' &&
           apiKey.length > 20 &&
           apiKey.startsWith('sk-ant-');
  }
}