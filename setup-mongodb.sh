#!/bin/bash

# MongoDB Setup Script for Persona Research Platform

echo "🚀 Setting up MongoDB for Persona Research Platform..."

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB is not installed. Please install MongoDB first."
    echo ""
    echo "On macOS with Homebrew:"
    echo "  brew tap mongodb/brew"
    echo "  brew install mongodb-community@7.0"
    echo ""
    echo "On Ubuntu:"
    echo "  sudo apt-get install mongodb"
    echo ""
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "📦 Starting MongoDB..."
    
    # Start MongoDB on macOS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew services start mongodb/brew/mongodb-community
    else
        # Start MongoDB on Linux
        sudo systemctl start mongod
    fi
    
    # Wait for MongoDB to start
    echo "⏳ Waiting for MongoDB to start..."
    sleep 5
else
    echo "✅ MongoDB is already running"
fi

# Check MongoDB connection
echo "🔍 Testing MongoDB connection..."
if mongosh --eval "db.runCommand('ping').ok" --quiet > /dev/null 2>&1; then
    echo "✅ Successfully connected to MongoDB"
else
    echo "❌ Failed to connect to MongoDB"
    exit 1
fi

# Create database and collections
echo "📊 Initializing database structure..."

mongosh persona-research --eval "
// Create collections with validation
db.createCollection('users', {
  validator: {
    \$jsonSchema: {
      bsonType: 'object',
      required: ['email'],
      properties: {
        email: { bsonType: 'string' },
        name: { bsonType: 'string' },
        avatar: { bsonType: 'string' }
      }
    }
  }
});

db.createCollection('documents', {
  validator: {
    \$jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'name', 'fileUrl'],
      properties: {
        userId: { bsonType: 'string' },
        name: { bsonType: 'string' },
        fileUrl: { bsonType: 'string' },
        content: { bsonType: 'string' },
        keywords: { bsonType: 'string' },
        analysisStatus: { 
          enum: ['pending', 'analyzing', 'completed', 'failed']
        }
      }
    }
  }
});

db.createCollection('analysissessions', {
  validator: {
    \$jsonSchema: {
      bsonType: 'object',
      required: ['documentId', 'userId', 'status', 'currentStep'],
      properties: {
        documentId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        status: { 
          enum: ['analyzing', 'completed', 'failed', 'cancelled']
        },
        progress: { bsonType: 'number', minimum: 0, maximum: 100 },
        currentStep: { bsonType: 'string' },
        errorMessage: { bsonType: 'string' }
      }
    }
  }
});

db.createCollection('searchresults', {
  validator: {
    \$jsonSchema: {
      bsonType: 'object',
      required: ['documentId', 'userId', 'query', 'title', 'url', 'snippet', 'sourceType', 'relevanceScore'],
      properties: {
        documentId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        query: { bsonType: 'string' },
        title: { bsonType: 'string' },
        url: { bsonType: 'string' },
        snippet: { bsonType: 'string' },
        sourceType: { 
          enum: ['academic', 'news', 'web', 'social', 'government', 'organization']
        },
        relevanceScore: { bsonType: 'number', minimum: 0, maximum: 1 }
      }
    }
  }
});

// Create indexes for better performance
db.documents.createIndex({ 'userId': 1, 'createdAt': -1 });
db.documents.createIndex({ 'analysisStatus': 1 });
db.analysissessions.createIndex({ 'documentId': 1, 'createdAt': -1 });
db.analysissessions.createIndex({ 'userId': 1, 'status': 1 });
db.searchresults.createIndex({ 'documentId': 1, 'relevanceScore': -1 });
db.searchresults.createIndex({ 'userId': 1, 'createdAt': -1 });
db.searchresults.createIndex({ 'sourceType': 1 });

print('✅ Database collections and indexes created successfully');
"

echo "🎉 MongoDB setup completed successfully!"
echo ""
echo "Database: persona-research"
echo "Connection: mongodb://localhost:27017/persona-research"
echo ""
echo "Collections created:"
echo "  - users"
echo "  - documents" 
echo "  - analysissessions"
echo "  - searchresults"
echo ""
echo "You can now start your development server with: npm run dev"
