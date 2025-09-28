import { authService } from '../lib/auth';
import { documentService, analysisSessionService, searchResultService } from '../lib/services';

// Mock AI service for development
const mockAI = {
  async generateText(options: { prompt: string; maxTokens?: number }): Promise<{ text: string }> {
    // Simulate AI keyword extraction
    const sampleKeywords = [
      'machine learning', 'artificial intelligence', 'data science', 'neural networks',
      'deep learning', 'computer vision', 'natural language processing', 'big data',
      'cloud computing', 'cybersecurity', 'blockchain', 'IoT'
    ];
    
    const keywords = sampleKeywords
      .sort(() => 0.5 - Math.random())
      .slice(0, 8)
      .join(', ');
    
    return { text: keywords };
  }
};

// Mock storage service
const mockStorage = {
  async upload(file: File, path: string, options?: any): Promise<{ publicUrl: string }> {
    // In a real app, this would upload to cloud storage
    const url = `https://mock-storage.com/${path}`;
    return { publicUrl: url };
  }
};

// Mock data extraction service
const mockData = {
  async extractFromBlob(file: File): Promise<string> {
    // In a real app, this would extract text from various file types
    return `Extracted content from ${file.name}. This is mock content for development purposes.`;
  },

  async search(query: string, options: any = {}): Promise<any> {
    // Mock search results
    const mockResults = {
      organic_results: [
        {
          title: `Research on ${query}`,
          link: `https://example.com/research/${encodeURIComponent(query)}`,
          snippet: `Recent developments in ${query} show promising results...`
        },
        {
          title: `${query} - Industry Applications`,
          link: `https://example.com/industry/${encodeURIComponent(query)}`,
          snippet: `Companies are implementing ${query} technologies...`
        }
      ],
      news_results: [
        {
          title: `Breaking: ${query} Breakthrough`,
          link: `https://news.example.com/${encodeURIComponent(query)}`,
          snippet: `Scientists announce major advancement in ${query}...`
        }
      ]
    };

    return mockResults;
  }
};

// Main client object that mimics the Blink SDK structure
const client = {
  auth: authService,
  
  db: {
    documents: documentService,
    analysisSessions: analysisSessionService,
    searchResults: searchResultService
  },

  ai: mockAI,
  storage: mockStorage,
  data: mockData
};

export default client;