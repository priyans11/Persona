# MongoDB Setup Guide for Persona Research Platform

This guide will help you set up a local MongoDB database to replace the Blink database integration.

## Prerequisites

### 1. Install MongoDB

**On macOS (using Homebrew):**
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community@7.0

# Start MongoDB service
brew services start mongodb/brew/mongodb-community
```

**On Ubuntu/Debian:**
```bash
# Import MongoDB public key
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update package list and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod
```

**On Windows:**
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. MongoDB will start automatically as a Windows service

### 2. Verify MongoDB Installation

```bash
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"

# If successful, you should see: { ok: 1 }
```

## Setup Instructions

### 1. Install Node.js Dependencies

```bash
npm install mongoose @types/mongoose dotenv
```

### 2. Run the Setup Script

```bash
# Make the script executable (macOS/Linux only)
chmod +x setup-mongodb.sh

# Run the setup script
./setup-mongodb.sh
```

### 3. Environment Configuration

The setup automatically creates the correct environment variables in `.env`:

```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/persona-research

# Application Configuration
NODE_ENV=development
```

### 4. Database Structure

The setup creates the following collections:

#### **users**
- `_id`: Unique identifier
- `email`: User email (required)
- `name`: User display name
- `avatar`: Profile picture URL
- `createdAt`, `updatedAt`: Timestamps

#### **documents**
- `_id`: Unique identifier
- `userId`: Reference to user
- `name`: Document name
- `fileUrl`: URL to uploaded file
- `content`: Extracted text content
- `keywords`: Generated keywords
- `analysisStatus`: pending | analyzing | completed | failed
- `metadata`: File size, type, page count, language
- `createdAt`, `updatedAt`: Timestamps

#### **analysissessions**
- `_id`: Unique identifier
- `documentId`: Reference to document
- `userId`: Reference to user
- `status`: analyzing | completed | failed | cancelled
- `progress`: Number (0-100)
- `currentStep`: Current analysis step
- `errorMessage`: Error details if failed
- `results`: Analysis results (keywords, sentiment, entities, topics)
- `createdAt`, `updatedAt`: Timestamps

#### **searchresults**
- `_id`: Unique identifier
- `documentId`: Reference to document
- `userId`: Reference to user
- `query`: Search query used
- `title`: Result title
- `url`: Result URL
- `snippet`: Result snippet/description
- `sourceType`: academic | news | web | social | government | organization
- `contactInfo`: Contact details (email, phone, address, social media)
- `relevanceScore`: Number (0-1)
- `metadata`: Publish date, author, domain, language
- `createdAt`, `updatedAt`: Timestamps

### 5. Start the Application

```bash
npm run dev
```

## Database Management

### Connect to MongoDB Shell

```bash
mongosh persona-research
```

### Common Commands

```javascript
// View all collections
show collections

// View documents
db.documents.find().pretty()

// View analysis sessions
db.analysissessions.find().pretty()

// View search results
db.searchresults.find().pretty()

// Count documents by status
db.documents.countDocuments({ analysisStatus: "completed" })

// Find documents by user
db.documents.find({ userId: "user_123" })

// Clear all data (be careful!)
db.documents.deleteMany({})
db.analysissessions.deleteMany({})
db.searchresults.deleteMany({})
```

### Backup and Restore

```bash
# Create backup
mongodump --db persona-research --out ./backup

# Restore from backup
mongorestore --db persona-research ./backup/persona-research
```

## Development Features

### Mock Data and Services

The current setup includes mock implementations for:

- **Authentication**: Mock user session
- **File Storage**: Simulated file upload URLs
- **Text Extraction**: Mock content extraction from files
- **AI Services**: Mock keyword generation
- **Search APIs**: Mock research and news search results

### Real Implementation Notes

For production, you should replace the mock services with:

- **Authentication**: Firebase Auth, Auth0, or custom JWT
- **File Storage**: AWS S3, Google Cloud Storage, or Cloudinary
- **Text Extraction**: AWS Textract, Azure Document Intelligence, or pdf-parse
- **AI Services**: OpenAI GPT, Claude, or Google AI
- **Search APIs**: Google Custom Search, Bing Search API, or academic databases

## Troubleshooting

### MongoDB Connection Issues

```bash
# Check MongoDB status
brew services list | grep mongodb  # macOS
sudo systemctl status mongod       # Linux

# Restart MongoDB
brew services restart mongodb/brew/mongodb-community  # macOS
sudo systemctl restart mongod                        # Linux

# Check MongoDB logs
tail -f /usr/local/var/log/mongodb/mongo.log         # macOS
tail -f /var/log/mongodb/mongod.log                  # Linux
```

### Common Errors

1. **"Port already in use"**: Another MongoDB instance is running
   ```bash
   sudo pkill mongod
   brew services start mongodb/brew/mongodb-community
   ```

2. **"Permission denied"**: MongoDB data directory permissions
   ```bash
   sudo chown -R $(whoami) /usr/local/var/mongodb
   ```

3. **"Connection refused"**: MongoDB service not started
   ```bash
   brew services start mongodb/brew/mongodb-community
   ```

## Performance Optimization

### Indexes

The setup automatically creates indexes for:
- User document lookups
- Document status queries
- Analysis session searches
- Search result relevance sorting

### Production Considerations

- Enable MongoDB authentication
- Set up replica sets for high availability
- Configure proper backup strategies
- Monitor database performance
- Implement connection pooling
- Set up logging and metrics

## Next Steps

1. **Authentication**: Implement real user authentication
2. **File Upload**: Set up cloud file storage
3. **AI Integration**: Connect to real AI services
4. **Search APIs**: Integrate with research databases
5. **Monitoring**: Add database monitoring and alerts
6. **Testing**: Write unit and integration tests
7. **Deployment**: Set up production MongoDB cluster
