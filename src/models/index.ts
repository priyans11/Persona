import mongoose, { Schema, Document as MongoDocument, Model } from 'mongoose';

// User Schema
export interface IUser extends MongoDocument {
  _id: string;
  email: string;
  name?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  name: { type: String },
  avatar: { type: String },
}, {
  timestamps: true,
});

// Document Schema
export interface IDocument extends MongoDocument {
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

const DocumentSchema = new Schema<IDocument>({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  fileUrl: { type: String, required: true },
  content: { type: String, default: '' },
  keywords: { type: String, default: '' },
  analysisStatus: { 
    type: String, 
    enum: ['pending', 'analyzing', 'completed', 'failed'],
    default: 'pending'
  },
  metadata: {
    fileSize: { type: Number },
    fileType: { type: String },
    pageCount: { type: Number },
    language: { type: String, default: 'en' }
  }
}, {
  timestamps: true,
});

// Analysis Session Schema
export interface IAnalysisSession extends MongoDocument {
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

const AnalysisSessionSchema = new Schema<IAnalysisSession>({
  documentId: { type: String, required: true },
  userId: { type: String, required: true },
  status: {
    type: String,
    enum: ['analyzing', 'completed', 'failed', 'cancelled'],
    default: 'analyzing'
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  currentStep: { type: String, required: true },
  errorMessage: { type: String },
  results: {
    keyPhrases: [{ type: String }],
    sentiment: {
      score: { type: Number },
      magnitude: { type: Number },
      label: { type: String, enum: ['positive', 'negative', 'neutral'] }
    },
    entities: [{
      name: { type: String },
      type: { type: String },
      confidence: { type: Number }
    }],
    topics: [{ type: String }]
  }
}, {
  timestamps: true,
});

// Search Results Schema
export interface ISearchResult extends MongoDocument {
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

const SearchResultSchema = new Schema<ISearchResult>({
  documentId: { type: String, required: true },
  userId: { type: String, required: true },
  query: { type: String, required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  snippet: { type: String, required: true },
  sourceType: {
    type: String,
    enum: ['academic', 'news', 'web', 'social', 'government', 'organization'],
    required: true
  },
  contactInfo: {
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    website: { type: String },
    socialMedia: {
      twitter: { type: String },
      linkedin: { type: String },
      facebook: { type: String }
    }
  },
  relevanceScore: { type: Number, required: true, min: 0, max: 1 },
  metadata: {
    publishDate: { type: Date },
    author: { type: String },
    domain: { type: String },
    language: { type: String, default: 'en' }
  }
}, {
  timestamps: true,
});

// Create indexes for better performance
DocumentSchema.index({ userId: 1, createdAt: -1 });
DocumentSchema.index({ analysisStatus: 1 });

AnalysisSessionSchema.index({ documentId: 1, createdAt: -1 });
AnalysisSessionSchema.index({ userId: 1, status: 1 });

SearchResultSchema.index({ documentId: 1, relevanceScore: -1 });
SearchResultSchema.index({ userId: 1, createdAt: -1 });
SearchResultSchema.index({ sourceType: 1 });

// Export Models
export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const DocumentModel: Model<IDocument> = mongoose.models.Document || mongoose.model<IDocument>('Document', DocumentSchema);
export const AnalysisSession: Model<IAnalysisSession> = mongoose.models.AnalysisSession || mongoose.model<IAnalysisSession>('AnalysisSession', AnalysisSessionSchema);
export const SearchResult: Model<ISearchResult> = mongoose.models.SearchResult || mongoose.model<ISearchResult>('SearchResult', SearchResultSchema);
