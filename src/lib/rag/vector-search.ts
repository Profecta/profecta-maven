import { createClient } from '@supabase/supabase-js';

interface VectorSearchResult {
  content: string;
  metadata: {
    source: string;
    category: string;
    relevanceScore: number;
  };
}

interface SearchQuery {
  query: string;
  filters?: {
    category?: string;
    source?: string;
    minScore?: number;
  };
  limit?: number;
}

export class VectorSearchRAG {
  private supabase;

  constructor() {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase credentials not configured');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✅ [VECTOR SEARCH RAG] Initialized successfully');
  }

  async searchRelevantContext(
    userQuery: string,
    conversationContext: string = '',
    productContext?: string
  ): Promise<string> {
    try {
      console.log('🔍 [VECTOR SEARCH RAG] Searching for relevant context...');

      // Enhanced query that combines user query with context
      const enhancedQuery = this.enhanceSearchQuery(userQuery, conversationContext, productContext);

      // Perform vector similarity search
      const searchResults = await this.performVectorSearch({
        query: enhancedQuery,
        filters: {
          category: productContext,
          minScore: 0.7
        },
        limit: 5
      });

      // Process and rank results
      const processedResults = await this.processSearchResults(searchResults, userQuery);

      // Generate contextualized response
      return this.generateContextualResponse(processedResults, userQuery);

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] Error searching context:', error);
      return this.getFallbackContext(userQuery, productContext);
    }
  }

  private enhanceSearchQuery(
    userQuery: string,
    conversationContext: string,
    productContext?: string
  ): string {
    let enhancedQuery = userQuery;

    // Add product context to search query
    if (productContext) {
      const contextKeywords = {
        'maven-strategize': 'product strategy strategic planning business analysis',
        'maven-implementation': 'product requirements PRD user stories technical specifications',
        'skill-sprints': 'product management skills learning scenarios challenges',
        'daily-challenge': 'product management daily practice evaluation scoring'
      };

      const keywords = contextKeywords[productContext];
      if (keywords) {
        enhancedQuery = `${enhancedQuery} ${keywords}`;
      }
    }

    // Extract key topics from conversation context
    if (conversationContext) {
      const topics = this.extractKeyTopics(conversationContext);
      enhancedQuery = `${enhancedQuery} ${topics.join(' ')}`;
    }

    return enhancedQuery;
  }

  private async performVectorSearch(searchQuery: SearchQuery): Promise<VectorSearchResult[]> {
    try {
      // For now, implement a basic text search since vector embeddings need to be set up
      // In a full implementation, this would use pgvector with embeddings
      const { data, error } = await this.supabase
        .from('knowledge_base')
        .select('content, metadata, category, source')
        .textSearch('content', searchQuery.query, {
          type: 'websearch',
          config: 'english'
        })
        .limit(searchQuery.limit || 10);

      if (error) {
        console.warn('⚠️ [VECTOR SEARCH RAG] Search query failed, using fallback:', error);
        return [];
      }

      return (data || []).map(item => ({
        content: item.content,
        metadata: {
          source: item.source || 'knowledge_base',
          category: item.category || 'general',
          relevanceScore: 0.8 // Would be calculated from vector similarity in full implementation
        }
      }));

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] Vector search failed:', error);
      return [];
    }
  }

  private async processSearchResults(
    results: VectorSearchResult[],
    originalQuery: string
  ): Promise<VectorSearchResult[]> {
    // Score and rank results based on relevance to original query
    const scoredResults = results.map(result => {
      const relevanceScore = this.calculateRelevanceScore(result.content, originalQuery);
      return {
        ...result,
        metadata: {
          ...result.metadata,
          relevanceScore
        }
      };
    });

    // Sort by relevance score and return top results
    return scoredResults
      .sort((a, b) => b.metadata.relevanceScore - a.metadata.relevanceScore)
      .slice(0, 5);
  }

  private calculateRelevanceScore(content: string, query: string): number {
    // Simple keyword matching relevance score
    // In a full implementation, this would use semantic similarity
    const queryWords = query.toLowerCase().split(/\s+/);
    const contentWords = content.toLowerCase().split(/\s+/);

    let matchCount = 0;
    queryWords.forEach(word => {
      if (contentWords.some(contentWord => contentWord.includes(word) || word.includes(contentWord))) {
        matchCount++;
      }
    });

    return Math.min(matchCount / queryWords.length, 1.0);
  }

  private generateContextualResponse(results: VectorSearchResult[], query: string): string {
    if (results.length === 0) {
      return '';
    }

    const contextParts = results.map((result, index) => {
      return `[Context ${index + 1} - ${result.metadata.category}]:\n${result.content}`;
    });

    return `Relevant context information:

${contextParts.join('\n\n')}

---`;
  }

  private extractKeyTopics(text: string): string[] {
    // Extract important terms and concepts from conversation context
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.includes(word));

    // Get unique words and return top 10 most relevant
    const uniqueWords = [...new Set(words)];
    return uniqueWords.slice(0, 10);
  }

  private getFallbackContext(userQuery: string, productContext?: string): string {
    // Provide basic context when vector search fails
    const fallbackContexts = {
      'maven-strategize': `Product strategy involves analyzing market opportunities, competitive landscape, and user needs to make informed decisions about product direction. Key frameworks include SWOT analysis, Porter's Five Forces, and Jobs-to-be-Done methodology.`,

      'maven-implementation': `Product implementation requires creating detailed specifications, user stories with acceptance criteria, technical requirements, and project timelines. Key documents include PRDs, technical specs, and go-to-market plans.`,

      'skill-sprints': `Product management skills develop through practice with real-world scenarios. Key competencies include strategic thinking, problem-solving, stakeholder management, and data-driven decision making.`,

      'daily-challenge': `Daily product management practice helps build core skills through focused exercises. Evaluation considers strategic thinking, business impact, user focus, and implementation feasibility.`
    };

    return fallbackContexts[productContext] || 'Consider product management best practices, user needs, business objectives, and implementation constraints when addressing this query.';
  }

  // Method to add new content to the knowledge base
  async addToKnowledgeBase(
    content: string,
    metadata: {
      source: string;
      category: string;
      title?: string;
      tags?: string[];
    }
  ): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('knowledge_base')
        .insert({
          content,
          metadata: metadata,
          category: metadata.category,
          source: metadata.source,
          created_at: new Date().toISOString()
        });

      if (error) {
        console.error('❌ [VECTOR SEARCH RAG] Error adding to knowledge base:', error);
        return false;
      }

      console.log('✅ [VECTOR SEARCH RAG] Content added to knowledge base');
      return true;

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] Failed to add content:', error);
      return false;
    }
  }

  // Method to search by category
  async searchByCategory(category: string, limit: number = 10): Promise<VectorSearchResult[]> {
    try {
      const { data, error } = await this.supabase
        .from('knowledge_base')
        .select('content, metadata, source')
        .eq('category', category)
        .limit(limit);

      if (error) {
        console.error('❌ [VECTOR SEARCH RAG] Error searching by category:', error);
        return [];
      }

      return (data || []).map(item => ({
        content: item.content,
        metadata: {
          source: item.source || 'knowledge_base',
          category: category,
          relevanceScore: 0.9
        }
      }));

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] Category search failed:', error);
      return [];
    }
  }

  // Method to test the RAG system
  async testRAGSystem(): Promise<boolean> {
    try {
      console.log('🧪 [VECTOR SEARCH RAG] Testing RAG system...');

      const testQuery = 'product strategy planning';
      const context = await this.searchRelevantContext(testQuery, '', 'maven-strategize');

      const isWorking = context.length > 0;

      if (isWorking) {
        console.log('✅ [VECTOR SEARCH RAG] RAG system test successful');
      } else {
        console.log('⚠️ [VECTOR SEARCH RAG] RAG system test returned empty context');
      }

      return isWorking;

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] RAG system test failed:', error);
      return false;
    }
  }

  // Method to get system statistics
  async getSystemStats(): Promise<{
    totalDocuments: number;
    categoryCounts: Record<string, number>;
  }> {
    try {
      const { count: totalDocuments } = await this.supabase
        .from('knowledge_base')
        .select('*', { count: 'exact', head: true });

      const { data: categoryData } = await this.supabase
        .from('knowledge_base')
        .select('category')
        .not('category', 'is', null);

      const categoryCounts = {};
      if (categoryData) {
        categoryData.forEach(item => {
          categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
        });
      }

      return {
        totalDocuments: totalDocuments || 0,
        categoryCounts
      };

    } catch (error) {
      console.error('❌ [VECTOR SEARCH RAG] Error getting stats:', error);
      return { totalDocuments: 0, categoryCounts: {} };
    }
  }
}