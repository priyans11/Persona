// Browser-compatible database service using localStorage
// This avoids Node.js dependencies like mongoose and process

export interface IUser {
  _id: string;
  email: string;
  name?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDocument {
  _id: string;
  userId: string;
  name: string;
  fileUrl: string;
  content: string;
  keywords: string;
  analysisStatus: 'pending' | 'analyzing' | 'completed' | 'failed';
  metadata?: {
    fileSize?: number;
    fileType?: string;
    pageCount?: number;
    language?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface IAnalysisSession {
  _id: string;
  documentId: string;
  userId: string;
  status: 'analyzing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  currentStep: string;
  errorMessage?: string;
  results?: {
    keyPhrases?: string[];
    sentiment?: {
      score: number;
      magnitude: number;
      label: 'positive' | 'negative' | 'neutral';
    };
    entities?: Array<{
      name: string;
      type: string;
      confidence: number;
    }>;
    topics?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ISearchResult {
  _id: string;
  documentId: string;
  userId: string;
  query: string;
  title: string;
  url: string;
  snippet: string;
  sourceType: 'academic' | 'news' | 'web' | 'social' | 'government' | 'organization';
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
    website?: string;
    socialMedia?: {
      twitter?: string;
      linkedin?: string;
      facebook?: string;
    };
  };
  relevanceScore: number;
  metadata?: {
    publishDate?: Date;
    author?: string;
    domain?: string;
    language?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseService {
  private static instance: DatabaseService;

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public async connect(): Promise<void> {
    // Browser-compatible connection (no-op)
    console.log('📦 Using browser localStorage for data persistence');
  }

  // Browser storage helpers
  private getFromStorage<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return [];
    }
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  }

  private generateId(prefix: string = 'item'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // User operations
  public async createUser(userData: Partial<IUser>): Promise<IUser> {
    await this.connect();
    const users = this.getFromStorage<IUser>('users');
    const user: IUser = {
      _id: userData._id || this.generateId('user'),
      email: userData.email!,
      name: userData.name,
      avatar: userData.avatar,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    users.push(user);
    this.saveToStorage('users', users);
    return user;
  }

  public async getUserById(id: string): Promise<IUser | null> {
    await this.connect();
    const users = this.getFromStorage<IUser>('users');
    return users.find(user => user._id === id) || null;
  }

  public async getUserByEmail(email: string): Promise<IUser | null> {
    await this.connect();
    const users = this.getFromStorage<IUser>('users');
    return users.find(user => user.email === email) || null;
  }

  // Document operations
  public async createDocument(documentData: Partial<IDocument>): Promise<IDocument> {
    await this.connect();
    const documents = this.getFromStorage<IDocument>('documents');
    const document: IDocument = {
      _id: documentData._id || this.generateId('doc'),
      userId: documentData.userId!,
      name: documentData.name!,
      fileUrl: documentData.fileUrl!,
      content: documentData.content || '',
      keywords: documentData.keywords || '',
      analysisStatus: documentData.analysisStatus || 'pending',
      metadata: documentData.metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    documents.push(document);
    this.saveToStorage('documents', documents);
    return document;
  }

  public async getDocumentById(id: string): Promise<IDocument | null> {
    await this.connect();
    const documents = this.getFromStorage<IDocument>('documents');
    return documents.find(doc => doc._id === id) || null;
  }

  public async getDocumentsByUserId(userId: string, options?: {
    limit?: number;
    skip?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<IDocument[]> {
    await this.connect();
    let documents = this.getFromStorage<IDocument>('documents').filter(doc => doc.userId === userId);

    if (options?.sortBy) {
      documents.sort((a: any, b: any) => {
        const aVal = a[options.sortBy!];
        const bVal = b[options.sortBy!];
        if (options.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1;
        }
        return aVal > bVal ? 1 : -1;
      });
    }

    if (options?.skip) {
      documents = documents.slice(options.skip);
    }

    if (options?.limit) {
      documents = documents.slice(0, options.limit);
    }

    return documents;
  }

  public async updateDocument(id: string, updateData: Partial<IDocument>): Promise<IDocument | null> {
    await this.connect();
    const documents = this.getFromStorage<IDocument>('documents');
    const index = documents.findIndex(doc => doc._id === id);
    
    if (index === -1) return null;

    documents[index] = { ...documents[index], ...updateData, updatedAt: new Date() };
    this.saveToStorage('documents', documents);
    return documents[index];
  }

  public async deleteDocument(id: string): Promise<boolean> {
    await this.connect();
    const documents = this.getFromStorage<IDocument>('documents');
    const index = documents.findIndex(doc => doc._id === id);
    
    if (index === -1) return false;

    documents.splice(index, 1);
    this.saveToStorage('documents', documents);
    return true;
  }

  // Analysis Session operations
  public async createAnalysisSession(sessionData: Partial<IAnalysisSession>): Promise<IAnalysisSession> {
    await this.connect();
    const sessions = this.getFromStorage<IAnalysisSession>('analysisSessions');
    const session: IAnalysisSession = {
      _id: sessionData._id || this.generateId('session'),
      documentId: sessionData.documentId!,
      userId: sessionData.userId!,
      status: sessionData.status || 'analyzing',
      progress: sessionData.progress || 0,
      currentStep: sessionData.currentStep!,
      errorMessage: sessionData.errorMessage,
      results: sessionData.results,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    sessions.push(session);
    this.saveToStorage('analysisSessions', sessions);
    return session;
  }

  public async getAnalysisSessionById(id: string): Promise<IAnalysisSession | null> {
    await this.connect();
    const sessions = this.getFromStorage<IAnalysisSession>('analysisSessions');
    return sessions.find(session => session._id === id) || null;
  }

  public async getAnalysisSessionsByDocumentId(documentId: string, options?: {
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<IAnalysisSession[]> {
    await this.connect();
    let sessions = this.getFromStorage<IAnalysisSession>('analysisSessions')
      .filter(session => session.documentId === documentId);

    if (options?.sortBy) {
      sessions.sort((a: any, b: any) => {
        const aVal = a[options.sortBy!];
        const bVal = b[options.sortBy!];
        if (options.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1;
        }
        return aVal > bVal ? 1 : -1;
      });
    }

    if (options?.limit) {
      sessions = sessions.slice(0, options.limit);
    }

    return sessions;
  }

  public async getAnalysisSessionsByUserId(userId: string, options?: {
    limit?: number;
    skip?: number;
    status?: string;
  }): Promise<IAnalysisSession[]> {
    await this.connect();
    let sessions = this.getFromStorage<IAnalysisSession>('analysisSessions')
      .filter(session => session.userId === userId);

    if (options?.status) {
      sessions = sessions.filter(session => session.status === options.status);
    }

    if (options?.skip) {
      sessions = sessions.slice(options.skip);
    }

    if (options?.limit) {
      sessions = sessions.slice(0, options.limit);
    }

    return sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async updateAnalysisSession(id: string, updateData: Partial<IAnalysisSession>): Promise<IAnalysisSession | null> {
    await this.connect();
    const sessions = this.getFromStorage<IAnalysisSession>('analysisSessions');
    const index = sessions.findIndex(session => session._id === id);
    
    if (index === -1) return null;

    sessions[index] = { ...sessions[index], ...updateData, updatedAt: new Date() };
    this.saveToStorage('analysisSessions', sessions);
    return sessions[index];
  }

  // Search Results operations
  public async createSearchResult(searchData: Partial<ISearchResult>): Promise<ISearchResult> {
    await this.connect();
    const results = this.getFromStorage<ISearchResult>('searchResults');
    const result: ISearchResult = {
      _id: searchData._id || this.generateId('search'),
      documentId: searchData.documentId!,
      userId: searchData.userId!,
      query: searchData.query!,
      title: searchData.title!,
      url: searchData.url!,
      snippet: searchData.snippet!,
      sourceType: searchData.sourceType!,
      contactInfo: searchData.contactInfo,
      relevanceScore: searchData.relevanceScore!,
      metadata: searchData.metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    results.push(result);
    this.saveToStorage('searchResults', results);
    return result;
  }

  public async getSearchResultsByDocumentId(documentId: string, options?: {
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    sourceType?: string;
  }): Promise<ISearchResult[]> {
    await this.connect();
    let results = this.getFromStorage<ISearchResult>('searchResults')
      .filter(result => result.documentId === documentId);

    if (options?.sourceType) {
      results = results.filter(result => result.sourceType === options.sourceType);
    }

    results.sort((a, b) => b.relevanceScore - a.relevanceScore);

    if (options?.limit) {
      results = results.slice(0, options.limit);
    }

    return results;
  }

  public async getSearchResultsByUserId(userId: string, options?: {
    limit?: number;
    skip?: number;
  }): Promise<ISearchResult[]> {
    await this.connect();
    let results = this.getFromStorage<ISearchResult>('searchResults')
      .filter(result => result.userId === userId);

    if (options?.skip) {
      results = results.slice(options.skip);
    }

    if (options?.limit) {
      results = results.slice(0, options.limit);
    }

    return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async deleteSearchResultsByDocumentId(documentId: string): Promise<number> {
    await this.connect();
    const results = this.getFromStorage<ISearchResult>('searchResults');
    const initialLength = results.length;
    const filtered = results.filter(result => result.documentId !== documentId);
    this.saveToStorage('searchResults', filtered);
    return initialLength - filtered.length;
  }

  // Utility methods
  public async getDocumentStats(userId: string): Promise<{
    totalDocuments: number;
    analyzedDocuments: number;
    pendingDocuments: number;
    failedDocuments: number;
  }> {
    await this.connect();
    const documents = this.getFromStorage<IDocument>('documents')
      .filter(doc => doc.userId === userId);

    return {
      totalDocuments: documents.length,
      analyzedDocuments: documents.filter(doc => doc.analysisStatus === 'completed').length,
      pendingDocuments: documents.filter(doc => doc.analysisStatus === 'pending').length,
      failedDocuments: documents.filter(doc => doc.analysisStatus === 'failed').length,
    };
  }

  public async searchDocuments(userId: string, searchTerm: string, options?: {
    limit?: number;
    skip?: number;
  }): Promise<IDocument[]> {
    await this.connect();
    let documents = this.getFromStorage<IDocument>('documents')
      .filter(doc => 
        doc.userId === userId &&
        (doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         doc.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
         doc.keywords.toLowerCase().includes(searchTerm.toLowerCase()))
      );

    if (options?.skip) {
      documents = documents.slice(options.skip);
    }

    if (options?.limit) {
      documents = documents.slice(0, options.limit);
    }

    return documents.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

// Export singleton instance
export const dbService = DatabaseService.getInstance();
