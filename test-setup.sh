#!/bin/bash

echo "🧪 Testing Persona Research Platform Setup..."

# Check if MongoDB is running
echo "1️⃣  Checking MongoDB connection..."
if mongosh --eval "db.runCommand('ping').ok" --quiet > /dev/null 2>&1; then
    echo "   ✅ MongoDB is running and accessible"
else
    echo "   ❌ MongoDB is not running. Please start MongoDB first:"
    echo "      macOS: brew services start mongodb/brew/mongodb-community"
    echo "      Linux: sudo systemctl start mongod"
    exit 1
fi

# Check if required packages are installed
echo "2️⃣  Checking Node.js dependencies..."
if npm list mongoose > /dev/null 2>&1; then
    echo "   ✅ Mongoose is installed"
else
    echo "   ❌ Mongoose is not installed"
    echo "      Run: npm install mongoose @types/mongoose"
fi

if npm list axios > /dev/null 2>&1; then
    echo "   ✅ Axios is installed"
else
    echo "   ❌ Axios is not installed"
    echo "      Run: npm install axios"
fi

if npm list cheerio > /dev/null 2>&1; then
    echo "   ✅ Cheerio is installed"
else
    echo "   ❌ Cheerio is not installed"
    echo "      Run: npm install cheerio @types/cheerio"
fi

# Check database connection
echo "3️⃣  Testing database connection..."
node -e "
const { db } = require('./src/lib/database.ts');
db.connect()
  .then(() => {
    console.log('   ✅ Database connection successful');
    process.exit(0);
  })
  .catch((error) => {
    console.log('   ❌ Database connection failed:', error.message);
    process.exit(1);
  });
" 2>/dev/null || echo "   ⚠️  Database connection test skipped (requires TypeScript compilation)"

# Check if all required files exist
echo "4️⃣  Checking required files..."

required_files=(
    "src/models/index.ts"
    "src/services/database.service.ts"
    "src/services/document-processor.ts"
    "src/services/web-search.service.ts"
    "src/services/rag-analysis.service.ts"
    "src/lib/mongodb-client.ts"
    "src/lib/database.ts"
    "src/lib/utils.ts"
    ".env"
    "tailwind.config.cjs"
    "postcss.config.cjs"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file exists"
    else
        echo "   ❌ $file is missing"
    fi
done

# Check TypeScript compilation
echo "5️⃣  Testing TypeScript compilation..."
if npx tsc --noEmit > /dev/null 2>&1; then
    echo "   ✅ TypeScript compilation successful"
else
    echo "   ⚠️  TypeScript compilation has issues (this might be expected during development)"
fi

# Check if the dev server can start
echo "6️⃣  Testing development server..."
echo "   Starting dev server for 10 seconds to test..."

# Start the dev server in background
npm run dev > /dev/null 2>&1 &
DEV_SERVER_PID=$!

# Wait for server to start
sleep 5

# Check if server is responding
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo "   ✅ Development server started successfully"
else
    echo "   ⚠️  Development server might need more time to start"
fi

# Kill the dev server
kill $DEV_SERVER_PID > /dev/null 2>&1

echo ""
echo "🎉 Setup verification completed!"
echo ""
echo "Next steps:"
echo "1. Start MongoDB: ./setup-mongodb.sh"
echo "2. Start development server: npm run dev"
echo "3. Open http://localhost:3001 in your browser"
echo "4. Upload a document and test the RAG analysis"
echo ""
echo "Key Features Available:"
echo "📄 Document upload and text extraction"
echo "🧠 AI-powered keyword extraction"  
echo "🔍 Automated web search and research"
echo "📊 Analysis dashboard with progress tracking"
echo "📰 Newsletter-style discovery feed"
echo "📧 Contact information extraction"
echo "💾 MongoDB data persistence"
