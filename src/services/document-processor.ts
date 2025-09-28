import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';

export interface DocumentProcessor {
  extractText(file: File): Promise<string>;
  extractKeywords(text: string): Promise<string[]>;
  analyzeContent(text: string): Promise<{
    topics: string[];
    entities: string[];
    sentiment: {
      score: number;
      label: 'positive' | 'negative' | 'neutral';
    };
  }>;
}

class LocalDocumentProcessor implements DocumentProcessor {
  async extractText(file: File): Promise<string> {
    const fileType = file.type;
    
    try {
      switch (fileType) {
        case 'application/pdf':
          return await this.extractPdfText(file);
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
          return await this.extractWordText(file);
        case 'text/plain':
          return await this.extractPlainText(file);
        default:
          throw new Error(`Unsupported file type: ${fileType}`);
      }
    } catch (error) {
      console.error('Text extraction failed:', error);
      return `Could not extract text from ${file.name}. File type: ${fileType}`;
    }
  }

  private async extractPdfText(file: File): Promise<string> {
    // For now, return a mock implementation
    // In production, you'd use libraries like pdf-parse or pdf2pic + OCR
    return `[PDF Content] This is extracted text from ${file.name}. 
    
    In a real implementation, this would contain the actual PDF text using libraries like:
    - pdf-parse for text extraction
    - Tesseract.js for OCR if needed
    - PDF.js for browser-based parsing`;
  }

  private async extractWordText(file: File): Promise<string> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      // For mammoth to work, you'd need to install it: npm install mammoth
      // const result = await mammoth.extractRawText({ arrayBuffer });
      // return result.value;
      
      // Mock implementation for now
      return `[Word Document Content] This is extracted text from ${file.name}.
      
      In a real implementation, this would use mammoth.js to extract text from Word documents.`;
    } catch (error) {
      console.error('Word extraction failed:', error);
      return `Could not extract text from Word document: ${file.name}`;
    }
  }

  private async extractPlainText(file: File): Promise<string> {
    try {
      return await file.text();
    } catch (error) {
      console.error('Plain text extraction failed:', error);
      return `Could not read text file: ${file.name}`;
    }
  }

  async extractKeywords(text: string): Promise<string[]> {
    // Simple keyword extraction algorithm
    // In production, you'd use libraries like natural, compromise, or AI APIs
    
    const commonWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
      'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
      'before', 'after', 'above', 'below', 'between', 'among', 'this', 'that',
      'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'must', 'can', 'shall'
    ]);

    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !commonWords.has(word));

    // Count word frequency
    const wordCount = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Return top 20 most frequent words
    return Object.entries(wordCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([word]) => word);
  }

  async analyzeContent(text: string): Promise<{
    topics: string[];
    entities: string[];
    sentiment: { score: number; label: 'positive' | 'negative' | 'neutral' };
  }> {
    // Mock analysis - in production, use AI APIs like OpenAI, Claude, or local models
    
    const keywords = await this.extractKeywords(text);
    
    // Simple sentiment analysis based on positive/negative word counts
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'positive', 'success', 'achieve', 'innovation'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'negative', 'fail', 'problem', 'issue', 'challenge', 'difficult'];
    
    const textLower = text.toLowerCase();
    const positiveCount = positiveWords.filter(word => textLower.includes(word)).length;
    const negativeCount = negativeWords.filter(word => textLower.includes(word)).length;
    
    let sentiment: { score: number; label: 'positive' | 'negative' | 'neutral' };
    if (positiveCount > negativeCount) {
      sentiment = { score: 0.7, label: 'positive' };
    } else if (negativeCount > positiveCount) {
      sentiment = { score: -0.7, label: 'negative' };
    } else {
      sentiment = { score: 0.0, label: 'neutral' };
    }

    // Extract potential entities (simple regex-based approach)
    const entities = [
      ...text.match(/[A-Z][a-z]+ [A-Z][a-z]+/g) || [], // Names
      ...text.match(/\b[A-Z][a-zA-Z]+ Inc\.|\b[A-Z][a-zA-Z]+ Corp\.|\b[A-Z][a-zA-Z]+ LLC/g) || [], // Companies
      ...text.match(/\b\d{4}\b/g) || [], // Years
    ].slice(0, 10);

    return {
      topics: keywords.slice(0, 10),
      entities: [...new Set(entities)].slice(0, 10),
      sentiment
    };
  }
}

export const documentProcessor = new LocalDocumentProcessor();
