import mongoose, { Document, Schema } from 'mongoose';

// Document Schema
export interface IDocument extends Document {
  id: string;
  userId: string;
  name: string;
  fileUrl: string;
  content: string;
  keywords: string;
  analysisStatus: 'pending' | 'analyzing' | 'analyzed' | 'completed' | 'error';
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  fileUrl: { type: String, required: true },
  content: { type: String, default: '' },
  keywords: { type: String, default: '' },
  analysisStatus: { 
    type: String, 
    enum: ['pending', 'analyzing', 'completed', 'error'], 
    default: 'pending' 
  }
}, {
  timestamps: true
});

// Analysis Session Schema
export interface IAnalysisSession extends Document {
  id: string;
  documentId: string;
  userId: string;
  status: 'analyzing' | 'searching' | 'completed' | 'error';
  progress: number;
  currentStep: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnalysisSessionSchema = new Schema<IAnalysisSession>({
  id: { type: String, required: true, unique: true },
  documentId: { type: String, required: true },
  userId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['analyzing', 'searching', 'completed', 'error'], 
    default: 'analyzing' 
  },
  progress: { type: Number, default: 0 },
  currentStep: { type: String, required: true },
  errorMessage: { type: String }
}, {
  timestamps: true
});

// Search Result Schema
export interface ISearchResult extends Document {
  id: string;
  documentId: string;
  userId: string;
  title: string;
  url: string;
  snippet: string;
  sourceType: 'research' | 'company' | 'news' | 'other';
  contactInfo: string; // JSON string
  relevanceScore: number;
  createdAt: Date;
}

const SearchResultSchema = new Schema<ISearchResult>({
  id: { type: String, required: true, unique: true },
  documentId: { type: String, required: true },
  userId: { type: String, required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  snippet: { type: String, default: '' },
  sourceType: { 
    type: String, 
    enum: ['research', 'company', 'news', 'other'], 
    default: 'other' 
  },
  contactInfo: { type: String, default: '{}' },
  relevanceScore: { type: Number, default: 0 }
}, {
  timestamps: true
});

// User Schema
export interface IUser extends Document {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true }
}, {
  timestamps: true
});

// Export Models
export const DocumentModel = mongoose.model<IDocument>('Document', DocumentSchema);
export const AnalysisSessionModel = mongoose.model<IAnalysisSession>('AnalysisSession', AnalysisSessionSchema);
export const SearchResultModel = mongoose.model<ISearchResult>('SearchResult', SearchResultSchema);
export const UserModel = mongoose.model<IUser>('User', UserSchema);
