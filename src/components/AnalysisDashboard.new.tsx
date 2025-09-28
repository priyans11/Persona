import React, { useState, useEffect } from 'react';
import { ArrowLeft, FileText, Brain, Search, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { dbService } from '../services/database.service';
import { ragAnalysisService } from '../services/rag-analysis.service';

interface AnalysisDashboardProps {
  documentId: string;
  onAnalysisComplete: () => void;
  onBack: () => void;
}

interface Document {
  id: string;
  name: string;
  content: string;
  keywords: string;
  analysisStatus: string;
}

interface AnalysisSession {
  id: string;
  status: string;
  progress: number;
  currentStep: string;
  errorMessage?: string;
}

function AnalysisDashboard({ documentId, onAnalysisComplete, onBack }: AnalysisDashboardProps) {
  const [document, setDocument] = useState<Document | null>(null);
  const [analysisSession, setAnalysisSession] = useState<AnalysisSession | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDocumentAndSession();
    const interval = setInterval(checkAnalysisProgress, 2000);
    return () => clearInterval(interval);
  }, [documentId]);

  const loadDocumentAndSession = async () => {
    try {
      setIsLoading(true);
      
      const doc = await dbService.getDocumentById(documentId);
      
      if (doc) {
        setDocument({
          id: doc._id,
          name: doc.name,
          content: doc.content,
          keywords: doc.keywords,
          analysisStatus: doc.analysisStatus
        });

        if (doc.keywords) {
          setKeywords(doc.keywords.split(', ').filter(k => k.trim()));
        }
      }

      const sessions = await dbService.getAnalysisSessionsByDocumentId(documentId, {
        limit: 1,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      });

      if (sessions.length > 0) {
        const session = sessions[0];
        setAnalysisSession({
          id: session._id,
          status: session.status,
          progress: session.progress,
          currentStep: session.currentStep,
          errorMessage: session.errorMessage
        });
      }

      // Load search results
      const results = await dbService.getSearchResultsByDocumentId(documentId, {
        limit: 20
      });
      setSearchResults(results);

    } catch (error) {
      console.error('Failed to load document:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAnalysisProgress = async () => {
    if (!analysisSession) return;

    try {
      const session = await dbService.getAnalysisSessionById(analysisSession.id);
      if (session) {
        setAnalysisSession({
          id: session._id,
          status: session.status,
          progress: session.progress,
          currentStep: session.currentStep,
          errorMessage: session.errorMessage
        });

        // Reload document to get updated keywords
        const doc = await dbService.getDocumentById(documentId);
        if (doc && doc.keywords !== document?.keywords) {
          setDocument(prev => prev ? { ...prev, keywords: doc.keywords, analysisStatus: doc.analysisStatus } : null);
          setKeywords(doc.keywords.split(', ').filter(k => k.trim()));
        }

        // Reload search results if analysis is progressing
        if (session.progress > 50) {
          const results = await dbService.getSearchResultsByDocumentId(documentId, {
            limit: 20
          });
          setSearchResults(results);
        }
      }
    } catch (error) {
      console.error('Error checking analysis progress:', error);
    }
  };

  const handleStartAnalysis = async () => {
    try {
      // Start the RAG analysis process
      await ragAnalysisService.analyzeDocument(documentId);
    } catch (error) {
      console.error('Failed to start analysis:', error);
    }
  };

  const getStatusIcon = () => {
    if (!analysisSession) return <AlertCircle className="h-4 w-4 text-gray-400" />;
    
    switch (analysisSession.status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'analyzing':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <Brain className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    if (!analysisSession) return 'secondary';
    
    switch (analysisSession.status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'destructive';
      case 'analyzing':
        return 'default';
      default:
        return 'secondary';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading analysis...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <h1 className="text-2xl font-bold">Analysis Dashboard</h1>
      </div>

      {/* Document Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {document?.name || 'Document'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            {getStatusIcon()}
            <Badge variant={getStatusColor() as any}>
              {analysisSession?.status || 'pending'}
            </Badge>
            <span className="text-sm text-gray-600">
              {analysisSession?.currentStep || 'Ready for analysis'}
            </span>
          </div>

          {analysisSession && analysisSession.status === 'analyzing' && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{analysisSession.progress}%</span>
              </div>
              <Progress value={analysisSession.progress} className="w-full" />
            </div>
          )}

          {!analysisSession && (
            <Button onClick={handleStartAnalysis} className="gap-2">
              <Brain className="h-4 w-4" />
              Start Analysis
            </Button>
          )}

          {analysisSession?.status === 'failed' && (
            <div className="mt-4">
              <p className="text-red-600 text-sm">
                {analysisSession.errorMessage || 'Analysis failed. Please try again.'}
              </p>
              <Button onClick={handleStartAnalysis} variant="outline" className="mt-2">
                Retry Analysis
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Keywords */}
      {keywords.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Extracted Keywords
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <Badge key={index} variant="outline">
                  {keyword}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Research Results ({searchResults.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {searchResults.slice(0, 10).map((result, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                  <h4 className="font-semibold text-sm">
                    <a 
                      href={result.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="hover:text-blue-600"
                    >
                      {result.title}
                    </a>
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {result.snippet}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {result.sourceType}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      Score: {result.relevanceScore.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            {searchResults.length > 10 && (
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={() => setSearchResults(prev => prev)} // Show all results
              >
                View All Results ({searchResults.length})
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default AnalysisDashboard;
