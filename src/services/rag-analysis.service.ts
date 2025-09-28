import { documentProcessor } from './document-processor';
import { webSearchService } from './web-search.service';
import { dbService } from './database.service';
import { IDocument, IAnalysisSession, ISearchResult } from '../models';

export interface RAGAnalysisService {
  analyzeDocument(documentId: string): Promise<void>;
  generateSearchQueries(keywords: string[], content: string): Promise<string[]>;
  performResearch(queries: string[]): Promise<ISearchResult[]>;
  extractContactInfo(searchResults: ISearchResult[]): Promise<ISearchResult[]>;
}

class LocalRAGAnalysisService implements RAGAnalysisService {
  async analyzeDocument(documentId: string): Promise<void> {
    console.log('🎯 RAG Analysis Service: Starting analysis for document', documentId);
    try {
      const document = await dbService.getDocumentById(documentId);
      if (!document) {
        throw new Error('Document not found');
      }

      console.log('📄 Document found:', document.name, 'Content length:', document.content.length);

      // Create analysis session
      const session = await dbService.createAnalysisSession({
        _id: `session_${Date.now()}`,
        documentId: document._id,
        userId: document.userId,
        status: 'analyzing',
        progress: 0,
        currentStep: 'Starting document analysis...'
      });

      console.log('📊 Analysis session created:', session._id);

      // Step 1: Extract and analyze content (20%)
      await this.updateProgress(session._id, 20, 'Extracting document content...');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Visual delay
      
      let content = document.content;
      if (!content || content.trim().length < 50) {
        // If content is empty or minimal, we need to extract it
        // This would happen if the file was just uploaded without text extraction
        content = 'Document content analysis in progress...';
      }

      // Step 2: Generate keywords and topics (40%)
      await this.updateProgress(session._id, 40, 'Analyzing content and extracting keywords...');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Visual delay
      
      const analysis = await documentProcessor.analyzeContent(content);
      const keywords = analysis.topics;

      // Update document with keywords
      await dbService.updateDocument(documentId, {
        keywords: keywords.join(', '),
        analysisStatus: 'analyzing'
      });

      // Step 3: Generate search queries (60%)
      await this.updateProgress(session._id, 60, 'Generating research queries...');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Visual delay
      
      const searchQueries = await this.generateSearchQueries(keywords, content);

      // Step 4: Perform web research (80%)
      await this.updateProgress(session._id, 80, 'Performing web research...');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Visual delay
      
      console.log('🔍 Starting web research with queries:', searchQueries.slice(0, 3));
      const searchResults = await this.performResearch(searchQueries);
      console.log('📊 Web search completed, found', searchResults.length, 'results');
      
      // Step 5: Extract contact information (90%)
      await this.updateProgress(session._id, 90, 'Extracting contact information...');
      
      const enrichedResults = await this.extractContactInfo(searchResults);

      // Save search results to database
      for (const result of enrichedResults) {
        await dbService.createSearchResult({
          _id: `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          documentId: document._id,
          userId: document.userId,
          query: result.query || 'general research',
          title: result.title,
          url: result.url,
          snippet: result.snippet,
          sourceType: this.determineSourceType(result.url),
          contactInfo: result.contactInfo,
          relevanceScore: this.calculateRelevanceScore(result, keywords),
          metadata: result.metadata
        });
      }

      // Step 6: Complete analysis (100%)
      await this.updateProgress(session._id, 100, 'Analysis completed successfully!');
      
      // Update document and session status
      await dbService.updateDocument(documentId, {
        analysisStatus: 'completed'
      });

      await dbService.updateAnalysisSession(session._id, {
        status: 'completed',
        progress: 100,
        currentStep: 'Analysis completed successfully!',
        results: {
          keyPhrases: keywords,
          sentiment: {
            ...analysis.sentiment,
            magnitude: Math.abs(analysis.sentiment.score) // Add magnitude based on score
          },
          entities: analysis.entities.map((entity, index) => ({
            name: entity,
            type: 'Entity', // Generic type for now
            confidence: 0.8 - (index * 0.1) // Decreasing confidence
          })),
          topics: analysis.topics
        }
      });

    } catch (error) {
      console.error('Document analysis failed:', error);
      
      // Update session with error
      const sessions = await dbService.getAnalysisSessionsByDocumentId(documentId, { limit: 1 });
      if (sessions.length > 0) {
        await dbService.updateAnalysisSession(sessions[0]._id, {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error occurred'
        });
      }

      // Update document status
      await dbService.updateDocument(documentId, {
        analysisStatus: 'failed'
      });
    }
  }

  async generateSearchQueries(keywords: string[], content: string): Promise<string[]> {
    const queries: string[] = [];
    
    // Generate different types of queries
    const queryTemplates = [
      // Academic research queries
      ...keywords.map(keyword => `${keyword} research papers academic`),
      ...keywords.map(keyword => `${keyword} latest studies university`),
      
      // Industry and company queries
      ...keywords.map(keyword => `${keyword} companies startups industry`),
      ...keywords.map(keyword => `${keyword} market analysis report`),
      
      // News and trends queries
      ...keywords.map(keyword => `${keyword} news trends 2024 2025`),
      ...keywords.map(keyword => `${keyword} developments innovation`),
      
      // Professional network queries
      ...keywords.map(keyword => `${keyword} experts professionals linkedin`),
      ...keywords.map(keyword => `${keyword} researchers scientists contact`),
    ];

    // Take top 12 queries to avoid overwhelming the search
    return queryTemplates.slice(0, 12);
  }

  async performResearch(queries: string[]): Promise<ISearchResult[]> {
    const allResults: any[] = [];
    
    // Perform searches in batches to avoid rate limiting
    const batchSize = 3;
    for (let i = 0; i < queries.length; i += batchSize) {
      const batch = queries.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (query) => {
        try {
          const results = await webSearchService.searchWeb(query, { limit: 3 });
          return results.map(result => ({ ...result, query }));
        } catch (error) {
          console.error(`Search failed for query: ${query}`, error);
          return [];
        }
      });

      const batchResults = await Promise.all(batchPromises);
      allResults.push(...batchResults.flat());
      
      // Add a small delay between batches
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Deduplicate results by URL
    const uniqueResults = allResults.filter((result, index, self) => 
      self.findIndex(r => r.url === result.url) === index
    );

    return uniqueResults.slice(0, 30); // Limit to 30 results
  }

  async extractContactInfo(searchResults: ISearchResult[]): Promise<ISearchResult[]> {
    const enrichedResults = [];
    
    for (const result of searchResults) {
      try {
        // Try to extract contact info for promising URLs
        if (this.shouldExtractContactInfo(result)) {
          const contactInfo = await webSearchService.scrapeContactInfo(result.url);
          
          enrichedResults.push({
            ...result,
            contactInfo: {
              ...result.contactInfo,
              ...contactInfo
            }
          });
        } else {
          enrichedResults.push(result);
        }
      } catch (error) {
        console.error(`Contact extraction failed for ${result.url}`, error);
        enrichedResults.push(result);
      }
      
      // Add delay to be respectful to servers
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return enrichedResults;
  }

  private async updateProgress(sessionId: string, progress: number, step: string): Promise<void> {
    console.log(`📊 Progress Update: ${progress}% - ${step}`);
    await dbService.updateAnalysisSession(sessionId, {
      progress,
      currentStep: step
    });
  }

  private determineSourceType(url: string): 'academic' | 'news' | 'web' | 'social' | 'government' | 'organization' {
    const domain = new URL(url).hostname.toLowerCase();
    
    if (domain.includes('edu') || domain.includes('scholar') || domain.includes('academia')) {
      return 'academic';
    } else if (domain.includes('news') || domain.includes('times') || domain.includes('post') || domain.includes('reuters')) {
      return 'news';
    } else if (domain.includes('linkedin') || domain.includes('twitter') || domain.includes('facebook')) {
      return 'social';
    } else if (domain.includes('gov') || domain.includes('government')) {
      return 'government';
    } else if (domain.includes('org') || domain.includes('company') || domain.includes('corp')) {
      return 'organization';
    } else {
      return 'web';
    }
  }

  private calculateRelevanceScore(result: any, keywords: string[]): number {
    const text = `${result.title} ${result.snippet}`.toLowerCase();
    let score = 0;
    
    keywords.forEach(keyword => {
      if (text.includes(keyword.toLowerCase())) {
        score += 0.2;
      }
    });

    // Boost score for certain domains
    const domain = new URL(result.url).hostname.toLowerCase();
    if (domain.includes('edu') || domain.includes('scholar')) {
      score += 0.3;
    } else if (domain.includes('company') || domain.includes('startup')) {
      score += 0.2;
    }

    return Math.min(score, 1.0); // Cap at 1.0
  }

  private shouldExtractContactInfo(result: any): boolean {
    const url = result.url.toLowerCase();
    
    // Extract contact info for company websites, organizational sites, etc.
    return (
      url.includes('company') ||
      url.includes('about') ||
      url.includes('contact') ||
      url.includes('startup') ||
      url.includes('org') ||
      (!url.includes('wikipedia') && !url.includes('news'))
    );
  }
}

export const ragAnalysisService = new LocalRAGAnalysisService();
