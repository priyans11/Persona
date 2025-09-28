# 🚀 Quick Start Guide for Mac M4 Air

## Prerequisites ✅
- [x] MongoDB Compass (you have this)
- [x] Node.js (installed)
- [x] npm packages (installed)

## Step 1: Start Your MongoDB

### Option A: Using MongoDB Compass
1. Open **MongoDB Compass**
2. Connect to your local MongoDB instance
3. Note the connection string (usually `mongodb://localhost:27017`)

### Option B: Using Terminal (if you know where your MongoDB is)
```bash
# If you have MongoDB installed elsewhere, start it
mongod --dbpath /path/to/your/data/directory
```

### Option C: Using Docker (if you prefer)
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Step 2: Update Connection String (if needed)

If your MongoDB runs on a different port, update `.env`:
```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:YOUR_PORT/persona-research
```

## Step 3: Start the Application

```bash
# Start the development server
npm run dev
```

The app will be available at: **http://localhost:3001**

## Step 4: Create Database Structure

When you first upload a document, the application will automatically create the necessary database collections:
- `users`
- `documents` 
- `analysissessions`
- `searchresults`

## 🎯 How to Use Your RAG Platform

### 1. Upload Document
- Click "Get Started" 
- Upload a PDF, Word doc, or text file
- The app will extract text content

### 2. AI Analysis
- The system will:
  - Extract keywords from your document
  - Analyze content for topics and entities
  - Generate research queries

### 3. Web Research
- Automatically searches for:
  - Related research papers
  - Companies working on similar topics
  - News and developments
  - Contact information

### 4. Discovery Feed
- View results in newsletter-style format
- Click cards to expand details
- Find contact information for outreach

## 🔧 Troubleshooting

### MongoDB Connection Issues
1. **Check if MongoDB is running**: Open MongoDB Compass and see if you can connect
2. **Check the port**: Default is 27017, but yours might be different
3. **Update .env**: Make sure `MONGODB_URI` matches your MongoDB connection

### Port 3001 Already in Use
```bash
# Change port in vite.config.ts or kill process using port 3001
lsof -ti:3001 | xargs kill -9
```

### Package Issues
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 🌟 Features Available

- ✅ **Document Upload & Processing**
- ✅ **AI-Powered Keyword Extraction** 
- ✅ **Automated Web Research**
- ✅ **Contact Information Discovery**
- ✅ **Newsletter-Style Results Feed**
- ✅ **MongoDB Data Persistence**
- ✅ **Real-time Analysis Progress**
- ✅ **Multiple File Format Support**

## 🚀 Start Developing

```bash
# Start the app
npm run dev

# Visit in browser
open http://localhost:3001
```

Upload a document and watch the magic happen! 🎉
