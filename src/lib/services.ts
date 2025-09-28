import { 
  DocumentModel, 
  AnalysisSessionModel, 
  SearchResultModel, 
  UserModel,
  IDocument,
  IAnalysisSession,
  ISearchResult,
  IUser
} from './models';
import { db } from './database';

// Generic repository pattern
class Repository<T> {
  constructor(private model: any) {}

  async create(data: Partial<T>): Promise<T> {
    await db.connect();
    const item = new this.model(data);
    return await item.save();
  }

  async findById(id: string): Promise<T | null> {
    await db.connect();
    return await this.model.findOne({ id });
  }

  async findOne(filter: any): Promise<T | null> {
    await db.connect();
    return await this.model.findOne(filter);
  }

  async findMany(filter: any = {}, options: any = {}): Promise<T[]> {
    await db.connect();
    let query = this.model.find(filter);

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.sort) {
      query = query.sort(options.sort);
    }

    return await query.exec();
  }

  async updateById(id: string, data: Partial<T>): Promise<T | null> {
    await db.connect();
    return await this.model.findOneAndUpdate(
      { id }, 
      { ...data, updatedAt: new Date() }, 
      { new: true }
    );
  }

  async deleteById(id: string): Promise<boolean> {
    await db.connect();
    const result = await this.model.deleteOne({ id });
    return result.deletedCount > 0;
  }

  async list(options: {
    where?: any;
    orderBy?: any;
    limit?: number;
  } = {}): Promise<T[]> {
    await db.connect();
    let query = this.model.find(options.where || {});

    if (options.orderBy) {
      // Convert orderBy format from { createdAt: 'desc' } to { createdAt: -1 }
      const sortOrder: any = {};
      Object.entries(options.orderBy).forEach(([key, value]) => {
        sortOrder[key] = value === 'desc' ? -1 : 1;
      });
      query = query.sort(sortOrder);
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return await query.exec();
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    return this.updateById(id, data);
  }
}

// Service classes
export class DocumentService extends Repository<IDocument> {
  constructor() {
    super(DocumentModel);
  }
}

export class AnalysisSessionService extends Repository<IAnalysisSession> {
  constructor() {
    super(AnalysisSessionModel);
  }
}

export class SearchResultService extends Repository<ISearchResult> {
  constructor() {
    super(SearchResultModel);
  }
}

export class UserService extends Repository<IUser> {
  constructor() {
    super(UserModel);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    await db.connect();
    return await UserModel.findOne({ email });
  }

  async createOrUpdate(userData: { id: string; email: string }): Promise<IUser> {
    await db.connect();
    const existingUser = await this.findById(userData.id);
    
    if (existingUser) {
      return existingUser;
    }

    return await this.create(userData);
  }
}

// Export service instances
export const documentService = new DocumentService();
export const analysisSessionService = new AnalysisSessionService();
export const searchResultService = new SearchResultService();
export const userService = new UserService();
