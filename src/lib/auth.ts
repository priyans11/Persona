import { userService } from './services';
import { IUser } from './models';

// Mock user for development
const MOCK_USER = {
  id: 'user_mock_123',
  email: 'demo@researchconnect.com'
};

class AuthService {
  private currentUser: IUser | null = null;
  private isAuthenticated = false;
  private authStateListeners: Array<(state: { user: IUser | null; isLoading: boolean }) => void> = [];

  constructor() {
    // Auto-authenticate with mock user in development
    this.initialize();
  }

  private async initialize() {
    try {
      // Create or get mock user from database
      const user = await userService.createOrUpdate(MOCK_USER);
      this.currentUser = user;
      this.isAuthenticated = true;
      this.notifyAuthStateChange(false);
    } catch (error) {
      console.error('Auth initialization failed:', error);
      this.notifyAuthStateChange(false);
    }
  }

  private notifyAuthStateChange(isLoading: boolean) {
    this.authStateListeners.forEach(listener => {
      listener({
        user: this.currentUser,
        isLoading
      });
    });
  }

  public onAuthStateChanged(callback: (state: { user: IUser | null; isLoading: boolean }) => void): () => void {
    this.authStateListeners.push(callback);

    // Immediately call with current state
    callback({
      user: this.currentUser,
      isLoading: false
    });

    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  public async me(): Promise<IUser> {
    if (!this.currentUser) {
      throw new Error('User not authenticated');
    }
    return this.currentUser;
  }

  public async login(): Promise<void> {
    // In a real app, this would handle actual authentication
    if (!this.isAuthenticated) {
      await this.initialize();
    }
  }

  public async logout(): Promise<void> {
    this.currentUser = null;
    this.isAuthenticated = false;
    this.notifyAuthStateChange(false);
  }

  public isLoggedIn(): boolean {
    return this.isAuthenticated && this.currentUser !== null;
  }
}

export const authService = new AuthService();
