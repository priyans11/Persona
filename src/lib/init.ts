import { db } from './database';
import { dbService } from '../services/database.service';

// Initialize database connection when the app starts
export const initializeApp = async () => {
  try {
    console.log('🚀 Initializing Persona Research Platform...');
    
    // Connect to MongoDB
    await db.connect();
    
    console.log('✅ Application initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize application:', error);
    throw error;
  }
};

// Export the database service for use in components
export { dbService };
export { blink } from './mongodb-client';
