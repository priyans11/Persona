import { dbService } from '../services/database.service';
import { documentProcessor } from '../services/document-processor';
import { webSearchService } from '../services/web-search.service';

// Mock user for demonstration - in a real app, this would come from authentication
const mockUser = {
  id: 'user_123',
  email: 'user@example.com',
  name: 'Test User'
};

// Create a Blink-compatible interface for our MongoDB service
export const blink = {
  auth: {
    async me() {
      return mockUser;
    }
  },
  
  db: {
    documents: {
      async list(options: { where?: any; limit?: number; orderBy?: any }) {
        const { where = {}, limit, orderBy } = options;
        const userId = where.userId || mockUser.id;
        
        let sortBy = 'createdAt';
        let sortOrder: 'asc' | 'desc' = 'desc';
        
        if (orderBy) {
          const key = Object.keys(orderBy)[0];
          if (key) {
            sortBy = key;
            sortOrder = orderBy[key] === 'desc' ? 'desc' : 'asc';
          }
        }
        
        const documents = await dbService.getDocumentsByUserId(userId, {
          limit,
          sortBy,
          sortOrder
        });
        
        return documents.map(doc => ({
          id: doc._id,
          userId: doc.userId,
          name: doc.name,
          fileUrl: doc.fileUrl,
          content: doc.content,
          keywords: doc.keywords,
          analysisStatus: doc.analysisStatus,
          createdAt: doc.createdAt,
          updatedAt: doc.updatedAt
        }));
      },
      
      async create(data: any) {
        const document = await dbService.createDocument({
          _id: data.id,
          userId: data.userId,
          name: data.name,
          fileUrl: data.fileUrl,
          content: data.content,
          keywords: data.keywords,
          analysisStatus: data.analysisStatus
        });
        
        return {
          id: document._id,
          userId: document.userId,
          name: document.name,
          fileUrl: document.fileUrl,
          content: document.content,
          keywords: document.keywords,
          analysisStatus: document.analysisStatus,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt
        };
      },
      
      async update(id: string, data: any) {
        const document = await dbService.updateDocument(id, data);
        if (!document) return null;
        
        return {
          id: document._id,
          userId: document.userId,
          name: document.name,
          fileUrl: document.fileUrl,
          content: document.content,
          keywords: document.keywords,
          analysisStatus: document.analysisStatus,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt
        };
      }
    },
    
    analysisSessions: {
      async list(options: { where?: any; limit?: number; orderBy?: any }) {
        const { where = {}, limit, orderBy } = options;
        const documentId = where.documentId;
        const userId = where.userId || mockUser.id;
        
        let sortBy = 'createdAt';
        let sortOrder: 'asc' | 'desc' = 'desc';
        
        if (orderBy) {
          const key = Object.keys(orderBy)[0];
          if (key) {
            sortBy = key;
            sortOrder = orderBy[key] === 'desc' ? 'desc' : 'asc';
          }
        }
        
        let sessions;
        if (documentId) {
          sessions = await dbService.getAnalysisSessionsByDocumentId(documentId, {
            limit,
            sortBy,
            sortOrder
          });
        } else {
          sessions = await dbService.getAnalysisSessionsByUserId(userId, {
            limit
          });
        }
        
        return sessions.map(session => ({
          id: session._id,
          documentId: session.documentId,
          userId: session.userId,
          status: session.status,
          progress: session.progress,
          currentStep: session.currentStep,
          errorMessage: session.errorMessage,
          results: session.results,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt
        }));
      },
      
      async create(data: any) {
        const session = await dbService.createAnalysisSession({
          _id: data.id,
          documentId: data.documentId,
          userId: data.userId,
          status: data.status,
          progress: data.progress,
          currentStep: data.currentStep
        });
        
        return {
          id: session._id,
          documentId: session.documentId,
          userId: session.userId,
          status: session.status,
          progress: session.progress,
          currentStep: session.currentStep,
          errorMessage: session.errorMessage,
          results: session.results,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt
        };
      },
      
      async update(id: string, data: any) {
        const session = await dbService.updateAnalysisSession(id, data);
        if (!session) return null;
        
        return {
          id: session._id,
          documentId: session.documentId,
          userId: session.userId,
          status: session.status,
          progress: session.progress,
          currentStep: session.currentStep,
          errorMessage: session.errorMessage,
          results: session.results,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt
        };
      }
    },
    
    searchResults: {
      async list(options: { where?: any; limit?: number; orderBy?: any }) {
        const { where = {}, limit, orderBy } = options;
        const documentId = where.documentId;
        const userId = where.userId || mockUser.id;
        
        let sortBy = 'relevanceScore';
        let sortOrder: 'asc' | 'desc' = 'desc';
        
        if (orderBy) {
          const key = Object.keys(orderBy)[0];
          if (key) {
            sortBy = key;
            sortOrder = orderBy[key] === 'desc' ? 'desc' : 'asc';
          }
        }
        
        let results;
        if (documentId) {
          results = await dbService.getSearchResultsByDocumentId(documentId, {
            limit,
            sortBy,
            sortOrder
          });
        } else {
          results = await dbService.getSearchResultsByUserId(userId, {
            limit
          });
        }
        
        return results.map(result => ({
          id: result._id,
          documentId: result.documentId,
          userId: result.userId,
          query: result.query,
          title: result.title,
          url: result.url,
          snippet: result.snippet,
          sourceType: result.sourceType,
          contactInfo: result.contactInfo,
          relevanceScore: result.relevanceScore,
          metadata: result.metadata,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt
        }));
      },
      
      async create(data: any) {
        const result = await dbService.createSearchResult({
          _id: data.id || `search_${Date.now()}`,
          documentId: data.documentId,
          userId: data.userId,
          query: data.query,
          title: data.title,
          url: data.url,
          snippet: data.snippet,
          sourceType: data.sourceType,
          contactInfo: data.contactInfo,
          relevanceScore: data.relevanceScore,
          metadata: data.metadata
        });
        
        return {
          id: result._id,
          documentId: result.documentId,
          userId: result.userId,
          query: result.query,
          title: result.title,
          url: result.url,
          snippet: result.snippet,
          sourceType: result.sourceType,
          contactInfo: result.contactInfo,
          relevanceScore: result.relevanceScore,
          metadata: result.metadata,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt
        };
      }
    }
  },
  
  storage: {
    async upload(file: File, path: string, options?: any) {
      // For now, we'll simulate file upload
      // In a real implementation, you'd upload to a service like AWS S3, Cloudinary, etc.
      const mockUrl = `https://example.com/uploads/${path}`;
      return { publicUrl: mockUrl };
    }
  },
  
  data: {
    async extractFromBlob(file: File): Promise<string> {
      try {
        return await documentProcessor.extractText(file);
      } catch (error) {
        console.error('Text extraction failed:', error);
        return `Could not extract text from ${file.name}`;
      }
    },
    
    async search(query: string, options?: { type?: string; limit?: number }) {
      try {
        const results = await webSearchService.searchWeb(query, options);
        return results.map(result => ({
          title: result.title,
          url: result.url,
          snippet: result.snippet,
          source: result.source,
          publishedDate: result.publishedDate,
          contactInfo: result.contactInfo
        }));
      } catch (error) {
        console.error('Web search failed:', error);
        return this.getMockSearchResults(query, options?.limit || 10);
      }
    },

    getMockSearchResults(query: string, limit: number) {
      // Fallback mock results
      const mockResults = [
        {
          title: `Research on ${query}`,
          url: `https://example.com/research/${query.replace(/\s+/g, '-')}`,
          snippet: `Latest findings and analysis related to ${query}. This comprehensive study explores various aspects and implications.`,
          source: 'Academic Journal',
          publishedDate: new Date().toISOString()
        },
        {
          title: `${query} - Industry Report`,
          url: `https://example.com/industry/${query.replace(/\s+/g, '-')}`,
          snippet: `Industry insights and market analysis for ${query}. Key trends and future projections included.`,
          source: 'Industry Publication',
          publishedDate: new Date(Date.now() - 86400000).toISOString()
        },
        {
          title: `Companies working on ${query}`,
          url: `https://example.com/companies/${query.replace(/\s+/g, '-')}`,
          snippet: `Leading organizations and startups focused on ${query}. Contact information and partnership opportunities.`,
          source: 'Business Directory',
          publishedDate: new Date(Date.now() - 172800000).toISOString()
        }
      ];

      return mockResults.slice(0, limit);
    }
  },
  
  ai: {
    async generateText(options: { prompt: string; maxTokens?: number }) {
      try {
        // If the prompt is asking for keywords from content
        if (options.prompt.includes('extract keywords') || options.prompt.includes('analyze document')) {
          // Extract text from the prompt if it contains document content
          const contentMatch = options.prompt.match(/Content:\s*(.+)/s);
          if (contentMatch) {
            const content = contentMatch[1];
            const keywords = await documentProcessor.extractKeywords(content);
            return { text: keywords.join(', ') };
          }
        }
        
        // Default keyword generation
        const sampleKeywords = [
          'machine learning', 'artificial intelligence', 'data science', 'neural networks',
          'deep learning', 'computer vision', 'natural language processing', 'big data',
          'cloud computing', 'cybersecurity', 'blockchain', 'IoT', 'quantum computing',
          'robotics', 'automation', 'digital transformation', 'predictive analytics',
          'augmented reality', 'virtual reality', 'edge computing'
        ];
        
        const keywords = sampleKeywords
          .sort(() => 0.5 - Math.random())
          .slice(0, 8)
          .join(', ');
        
        return { text: keywords };
      } catch (error) {
        console.error('AI text generation failed:', error);
        return { text: 'artificial intelligence, machine learning, data science, technology' };
      }
    },

    async analyzeDocument(content: string) {
      try {
        const analysis = await documentProcessor.analyzeContent(content);
        return {
          keywords: analysis.topics,
          entities: analysis.entities,
          sentiment: analysis.sentiment,
          topics: analysis.topics
        };
      } catch (error) {
        console.error('Document analysis failed:', error);
        return {
          keywords: ['technology', 'research', 'innovation'],
          entities: ['Organization', 'Person', 'Technology'],
          sentiment: { score: 0, label: 'neutral' as const },
          topics: ['general research', 'technology trends']
        };
      }
    }
  }
};

export default blink;
