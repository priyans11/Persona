import React, { useState, useEffect } from 'react';
import { ArrowLeft, ExternalLink, Mail, Globe, ChevronDown, ChevronUp, Search, Building2, FileText, Newspaper } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { blink } from '../lib/mongodb-client';

interface DiscoveryFeedProps {
  documentId: string;
  onBack: () => void;
}

interface SearchResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  sourceType: string;
  contactInfo: string;
  relevanceScore: number;
  createdAt: string;
}

interface Document {
  id: string;
  name: string;
  keywords: string;
}

function DiscoveryFeed({ documentId, onBack }: DiscoveryFeedProps) {
  const [document, setDocument] = useState<Document | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, [documentId]);

  const loadData = async () => {
    try {
      const user = await blink.auth.me();
      
      // Load document
      const documents = await blink.db.documents.list({
        where: { id: documentId, userId: user.id }
      });
      
      if (documents.length > 0) {
        setDocument(documents[0]);
      }

      // Load search results
      const results = await blink.db.searchResults.list({
        where: { documentId, userId: user.id },
        orderBy: { relevanceScore: 'desc' }
      });

      setSearchResults(results);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load data:', error);
      setLoading(false);
    }
  };

  const toggleCardExpansion = (cardId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'company':
        return <Building2 className="h-4 w-4" />;
      case 'research':
        return <FileText className="h-4 w-4" />;
      case 'news':
        return <Newspaper className="h-4 w-4" />;
      default:
        return <Globe className="h-4 w-4" />;
    }
  };

  const getSourceColor = (sourceType: string) => {
    switch (sourceType) {
      case 'company':
        return 'bg-blue-100 text-blue-700';
      case 'research':
        return 'bg-green-100 text-green-700';
      case 'news':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredResults = searchResults.filter(result => {
    if (filterType === 'all') return true;
    return result.sourceType === filterType;
  });

  const keywords = document?.keywords?.split(',').map(k => k.trim()).filter(Boolean) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="flex items-center space-x-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Analysis</span>
          </Button>
          <h1 className="font-semibold text-lg">Discovery Feed</h1>
          <div className="text-sm text-muted-foreground">
            {filteredResults.length} discoveries
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* Document Overview */}
          {document && (
            <Card className="bg-white/70">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <span>{document.name}</span>
                  </div>
                  <Badge variant="secondary">
                    {searchResults.length} related discoveries
                  </Badge>
                </CardTitle>
              </CardHeader>
              {keywords.length > 0 && (
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Research Keywords:</p>
                    <div className="flex flex-wrap gap-2">
                      {keywords.map((keyword, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={filterType === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('all')}
            >
              All Results ({searchResults.length})
            </Button>
            <Button 
              variant={filterType === 'research' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('research')}
            >
              <FileText className="h-4 w-4 mr-1" />
              Research ({searchResults.filter(r => r.sourceType === 'research').length})
            </Button>
            <Button 
              variant={filterType === 'company' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('company')}
            >
              <Building2 className="h-4 w-4 mr-1" />
              Companies ({searchResults.filter(r => r.sourceType === 'company').length})
            </Button>
            <Button 
              variant={filterType === 'news' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('news')}
            >
              <Newspaper className="h-4 w-4 mr-1" />
              News ({searchResults.filter(r => r.sourceType === 'news').length})
            </Button>
          </div>

          {/* Discovery Cards */}
          <div className="space-y-4">
            {filteredResults.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No discoveries found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your filters or run another analysis.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredResults.map((result) => {
                const isExpanded = expandedCards.has(result.id);
                const contactInfo = result.contactInfo ? JSON.parse(result.contactInfo) : {};

                return (
                  <Card key={result.id} className="bg-white/70 hover:bg-white/90 transition-colors">
                    <CardHeader 
                      className="cursor-pointer"
                      onClick={() => toggleCardExpansion(result.id)}
                    >
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <div className={`p-1.5 rounded-full ${getSourceColor(result.sourceType)}`}>
                            {getSourceIcon(result.sourceType)}
                          </div>
                          <span className="truncate">{result.title}</span>
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <Badge variant="outline" className="text-xs">
                            {Math.round(result.relevanceScore * 100)}% match
                          </Badge>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </CardTitle>
                    </CardHeader>

                    {isExpanded && (
                      <CardContent className="space-y-4 border-t pt-4">
                        {/* Snippet */}
                        <div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {result.snippet || 'No description available.'}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(result.url, '_blank');
                              }}
                            >
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Visit
                            </Button>
                            
                            {/* Contact buttons (if contact info available) */}
                            {contactInfo.email && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`mailto:${contactInfo.email}`, '_blank');
                                }}
                              >
                                <Mail className="h-3 w-3 mr-1" />
                                Email
                              </Button>
                            )}

                            {contactInfo.website && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(contactInfo.website, '_blank');
                                }}
                              >
                                <Globe className="h-3 w-3 mr-1" />
                                Website
                              </Button>
                            )}
                          </div>

                          <div className="text-xs text-muted-foreground">
                            {new Date(result.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })
            )}
          </div>

          {/* Action Button */}
          {filteredResults.length > 0 && (
            <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
              <CardContent className="p-8 text-center">
                <h3 className="text-lg font-semibold mb-2">Ready to Connect?</h3>
                <p className="text-muted-foreground mb-4">
                  Found interesting research or potential collaborators? Use the contact information 
                  provided to reach out and start building connections in your field.
                </p>
                <Button onClick={() => window.location.reload()} variant="outline">
                  <Search className="h-4 w-4 mr-2" />
                  Analyze Another Document
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

export default DiscoveryFeed;