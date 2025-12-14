import React, { useState, useEffect } from 'react';
import OpenAI from 'openai';

interface TaskRequest {
  id: string;
  type: 'reasoning' | 'artifact';
  prompt: string;
  context?: any;
  metadata?: Record<string, any>;
}

interface ArtifactResponse {
  id: string;
  type: string;
  content: string;
  metadata: Record<string, any>;
  reasoning?: string;
}

interface AIRouter {
  classifyTask: (prompt: string) => Promise<'reasoning' | 'artifact'>;
  routeToProvider: (task: TaskRequest) => Promise<ArtifactResponse>;
}

interface ContextPack {
  id: string;
  context: string;
  relevance: number;
  source: string;
}

export const AIOrchestrator: React.FC = () => {
  const [openai, setOpenai] = useState<OpenAI | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTask, setCurrentTask] = useState<TaskRequest | null>(null);
  const [response, setResponse] = useState<ArtifactResponse | null>(null);

  useEffect(() => {
    // Initialize OpenAI client - in production, this would come from environment variables
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY || 'demo-key';
    const client = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    });
    setOpenai(client);
  }, []);

  const aiRouter: AIRouter = {
    classifyTask: async (prompt: string): Promise<'reasoning' | 'artifact'> => {
      if (!openai) throw new Error('OpenAI client not initialized');

      const classification = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `Classify the following task as either 'reasoning' (complex analysis, strategic thinking) or 'artifact' (code generation, document creation, structured output).

            Reasoning tasks: strategic analysis, business logic, complex decision-making, problem diagnosis
            Artifact tasks: code generation, document creation, templates, structured data, UI components

            Respond with only 'reasoning' or 'artifact'.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 10,
        temperature: 0
      });

      const result = classification.choices[0]?.message?.content?.trim().toLowerCase();
      return result === 'reasoning' ? 'reasoning' : 'artifact';
    },

    routeToProvider: async (task: TaskRequest): Promise<ArtifactResponse> => {
      if (!openai) throw new Error('OpenAI client not initialized');

      if (task.type === 'reasoning') {
        return await handleReasoningTask(task);
      } else {
        return await handleArtifactTask(task);
      }
    }
  };

  const assembleContextPack = async (prompt: string): Promise<ContextPack[]> => {
    // Simulate RAG context retrieval - in production this would query Supabase vector DB
    const contextPacks: ContextPack[] = [
      {
        id: '1',
        context: 'React components should use TypeScript interfaces for props',
        relevance: 0.85,
        source: 'React Documentation'
      },
      {
        id: '2',
        context: 'Use Tailwind CSS classes for styling with dark mode support',
        relevance: 0.78,
        source: 'Project Style Guide'
      },
      {
        id: '3',
        context: 'Implement drag-and-drop using HTML5 API with visual feedback',
        relevance: 0.82,
        source: 'UX Guidelines'
      }
    ];

    return contextPacks.filter(pack => pack.relevance > 0.7);
  };

  const handleReasoningTask = async (task: TaskRequest): Promise<ArtifactResponse> => {
    if (!openai) throw new Error('OpenAI client not initialized');

    const contextPacks = await assembleContextPack(task.prompt);
    const contextString = contextPacks.map(pack => `${pack.source}: ${pack.context}`).join('\n');

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a strategic AI assistant. Provide detailed reasoning and analysis.

          Context:
          ${contextString}`
        },
        {
          role: "user",
          content: task.prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7
    });

    return {
      id: task.id,
      type: 'reasoning',
      content: completion.choices[0]?.message?.content || '',
      metadata: {
        model: 'gpt-4',
        provider: 'openai',
        contextPacks: contextPacks.length
      }
    };
  };

  const handleArtifactTask = async (task: TaskRequest): Promise<ArtifactResponse> => {
    if (!openai) throw new Error('OpenAI client not initialized');

    const contextPacks = await assembleContextPack(task.prompt);
    const contextString = contextPacks.map(pack => `${pack.source}: ${pack.context}`).join('\n');

    // Use structured outputs for artifact generation
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a code generation AI. Create high-quality artifacts following these guidelines:

          Context:
          ${contextString}

          - Generate production-ready code
          - Follow existing project patterns
          - Include proper TypeScript types
          - Use Tailwind CSS for styling
          - Implement proper error handling`
        },
        {
          role: "user",
          content: task.prompt
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "artifact_response",
          schema: {
            type: "object",
            properties: {
              artifact_type: {
                type: "string",
                enum: ["component", "function", "interface", "module", "document"]
              },
              content: {
                type: "string",
                description: "The generated artifact content"
              },
              dependencies: {
                type: "array",
                items: { type: "string" },
                description: "Required dependencies"
              },
              reasoning: {
                type: "string",
                description: "Explanation of design decisions"
              }
            },
            required: ["artifact_type", "content", "dependencies", "reasoning"],
            additionalProperties: false
          }
        }
      },
      max_tokens: 3000,
      temperature: 0.3
    });

    const result = JSON.parse(completion.choices[0]?.message?.content || '{}');

    return {
      id: task.id,
      type: 'artifact',
      content: result.content,
      metadata: {
        artifactType: result.artifact_type,
        dependencies: result.dependencies,
        model: 'gpt-4',
        provider: 'openai',
        contextPacks: contextPacks.length
      },
      reasoning: result.reasoning
    };
  };

  const processTask = async (prompt: string) => {
    if (!openai) return;

    setIsLoading(true);
    setResponse(null);

    try {
      const taskId = `task_${Date.now()}`;
      const taskType = await aiRouter.classifyTask(prompt);

      const task: TaskRequest = {
        id: taskId,
        type: taskType,
        prompt,
        metadata: { timestamp: new Date().toISOString() }
      };

      setCurrentTask(task);
      const result = await aiRouter.routeToProvider(task);
      setResponse(result);
    } catch (error) {
      console.error('AI Orchestrator error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        AI Orchestrator
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Task Prompt
          </label>
          <textarea
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            rows={3}
            placeholder="Enter your task prompt here..."
            onChange={(e) => {
              if (e.target.value && !isLoading) {
                processTask(e.target.value);
              }
            }}
          />
        </div>

        {currentTask && (
          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
            <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Task Type: {currentTask.type}
            </div>
            <div className="text-xs text-blue-700 dark:text-blue-300 mt-1">
              ID: {currentTask.id}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span>Processing...</span>
          </div>
        )}

        {response && (
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-md">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-green-900 dark:text-green-100">
                Response ({response.type})
              </h4>
              <span className="text-xs text-green-700 dark:text-green-300">
                {response.metadata.model}
              </span>
            </div>

            <div className="bg-white dark:bg-gray-800 p-3 rounded border">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                {response.content}
              </pre>
            </div>

            {response.reasoning && (
              <div className="mt-2">
                <div className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">
                  Reasoning:
                </div>
                <div className="text-sm text-green-700 dark:text-green-300">
                  {response.reasoning}
                </div>
              </div>
            )}

            <div className="mt-2 text-xs text-green-600 dark:text-green-400">
              Context Packs: {response.metadata.contextPacks} |
              Dependencies: {response.metadata.dependencies?.length || 0}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};