import React, { useState, useEffect } from 'react';
import { initializeApp, blink } from './lib/init';
import { FileText, Search, Globe, Users } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import UploadInterface from './components/UploadInterface';
import AnalysisDashboard from './components/AnalysisDashboard';
import DiscoveryFeed from './components/DiscoveryFeed';

interface User {
  id: string;
  email: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'landing' | 'upload' | 'analysis' | 'feed'>('landing');
  const [documentId, setDocumentId] = useState<string | null>(null);

  useEffect(() => {
    // Initialize database connection
    const initialize = async () => {
      try {
        await initializeApp();
        // Set a mock user for development
        setUser({
          id: 'user_123',
          email: 'user@example.com'
        });
        console.log('Application initialized successfully');
      } catch (error) {
        console.error('Failed to initialize application:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, []);

  const handleSignIn = () => {
    // Mock sign in - in a real app, this would handle actual authentication
    setUser({
      id: 'user_123',
      email: 'user@example.com'
    });
  };

  const handleSignOut = () => {
    setUser(null);
    setActiveView('landing');
  };

  const handleGetStarted = () => {
    if (!user) {
      handleSignIn();
    } else {
      setActiveView('upload');
    }
  };

  const handleDocumentUploaded = (docId: string) => {
    setDocumentId(docId);
    setActiveView('analysis');
  };

  const handleAnalysisComplete = () => {
    setActiveView('feed');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (activeView === 'upload') {
    return <UploadInterface onDocumentUploaded={handleDocumentUploaded} onBack={() => setActiveView('landing')} />;
  }

  if (activeView === 'analysis' && documentId) {
    return <AnalysisDashboard documentId={documentId} onAnalysisComplete={handleAnalysisComplete} onBack={() => setActiveView('upload')} />;
  }

  if (activeView === 'feed' && documentId) {
    return <DiscoveryFeed documentId={documentId} onBack={() => setActiveView('analysis')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Search className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-xl">Research Connect</span>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-muted-foreground">Welcome, {user.email}</span>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button onClick={handleSignIn}>Sign In</Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center space-y-6">
          <h1 className="text-5xl font-bold text-foreground leading-tight">
            AI-Powered Research
            <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Discovery Platform
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Upload your documents and discover related research, companies, people, and projects through 
            intelligent analysis and automated web search. Get organized insights with contact details for collaboration.
          </p>
          <div className="flex justify-center pt-4">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 rounded-full hover:scale-105 transition-transform"
              onClick={handleGetStarted}
            >
              Get Started
              <Search className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          <Card className="text-center border-0 bg-white/50 hover:bg-white/70 transition-colors">
            <CardHeader>
              <div className="mx-auto h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Document Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                RAG-powered analysis extracts key topics and insights from your uploaded documents
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 bg-white/50 hover:bg-white/70 transition-colors">
            <CardHeader>
              <div className="mx-auto h-12 w-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-accent" />
              </div>
              <CardTitle className="text-lg">Automated Search</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Intelligent web scraping finds related research, companies, and projects automatically
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 bg-white/50 hover:bg-white/70 transition-colors">
            <CardHeader>
              <div className="mx-auto h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Contact Discovery</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Extracts contact information for researchers, companies, and collaborators
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 bg-white/50 hover:bg-white/70 transition-colors">
            <CardHeader>
              <div className="mx-auto h-12 w-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-accent" />
              </div>
              <CardTitle className="text-lg">Curated Feed</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Newsletter-style expandable cards organize discoveries for easy exploration
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mt-20 space-y-12">
          <h2 className="text-3xl font-bold text-center">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-xl font-semibold">Upload Document</h3>
              <p className="text-muted-foreground">
                Upload your research paper, project document, or any text-based file for analysis
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 bg-accent rounded-full flex items-center justify-center text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-xl font-semibold">AI Analysis</h3>
              <p className="text-muted-foreground">
                Our RAG system analyzes content, extracts keywords, and performs intelligent web searches
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-xl font-semibold">Discover & Connect</h3>
              <p className="text-muted-foreground">
                Browse curated results with contact information to collaborate and learn from others
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;