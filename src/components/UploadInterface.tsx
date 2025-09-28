import React, { useState, useRef } from 'react';
import { Upload, FileText, X, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Progress } from './ui/progress';
import { dbService } from '../services/database.service';
import { documentProcessor } from '../services/document-processor';
import { ragAnalysisService } from '../services/rag-analysis.service';

interface UploadInterfaceProps {
  onDocumentUploaded: (documentId: string) => void;
  onBack: () => void;
}

function UploadInterface({ onDocumentUploaded, onBack }: UploadInterfaceProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Mock user for development
      const user = { id: 'user_123', email: 'user@example.com' };
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      // Extract text content from the document
      setUploadProgress(30);
      let content = '';
      try {
        content = await documentProcessor.extractText(selectedFile);
      } catch (error) {
        console.log('Could not extract text content:', error);
        // Continue without content - we can still analyze the file
        content = `Document: ${selectedFile.name}`;
      }

      // Create file URL for storage (in production, upload to cloud storage)
      const fileUrl = URL.createObjectURL(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(70);

      // Create document record
      const document = await dbService.createDocument({
        userId: user.id,
        name: selectedFile.name,
        fileUrl: fileUrl,
        content: content,
        keywords: '',
        analysisStatus: 'pending',
        metadata: {
          fileSize: selectedFile.size,
          fileType: selectedFile.type,
        }
      });

      setUploadProgress(90);

      // Don't start analysis automatically - let user control it
      console.log('� Document uploaded successfully:', document._id);

      setUploadProgress(100);

      // Call the upload callback
      onDocumentUploaded(document._id);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="flex items-center space-x-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
          <h1 className="font-semibold text-lg">Upload Document</h1>
          <div></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">Upload Your Document</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload a research paper, project document, or any text-based file to discover related research, 
              companies, and potential collaborators.
            </p>
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
              {!selectedFile ? (
                <div
                  className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                    dragActive 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50 hover:bg-primary/5'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.md"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-4">
                    <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-lg font-medium">Drop your file here, or click to browse</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Supports PDF, DOC, DOCX, TXT, MD files up to 10MB
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 p-4 bg-secondary rounded-lg">
                    <FileText className="h-8 w-8 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                    {!uploading && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {uploading && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} className="w-full" />
                    </div>
                  )}

                  <div className="flex space-x-4">
                    <Button
                      onClick={handleUpload}
                      disabled={uploading}
                      className="flex-1"
                    >
                      {uploading ? 'Uploading...' : 'Upload & Analyze'}
                    </Button>
                    {!uploading && (
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Change File
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Type Info */}
          <div className="max-w-2xl mx-auto">
            <h3 className="font-semibold mb-4">Supported File Types</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>PDF Documents</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>Word Documents (.doc, .docx)</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>Text Files (.txt)</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span>Markdown Files (.md)</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default UploadInterface;