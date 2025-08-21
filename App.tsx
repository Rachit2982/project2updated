import React, { useState, useCallback } from 'react';
import { UploadedFile, FileStatus } from './types';
import FileUpload from './components/FileUpload';
import ChatView from './components/ChatView';
import { SpinnerIcon } from './components/icons/Icons';

// Import parsing libraries which are resolved by the import map in index.html
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Set PDF.js worker source to enable parsing
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.5.136/build/pdf.worker.mjs`;

const App: React.FC = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isReadyForChat, setIsReadyForChat] = useState<boolean>(false);
  const [fileContext, setFileContext] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);

  const handleStartAnalysis = useCallback(async () => {
    if (files.length === 0) return;

    setIsParsing(true);
    let allFilesParsedSuccessfully = true;

    // Create a temporary copy to hold the new states
    const updatedFilesState = [...files];

    const fileProcessingPromises = files.map(async (uploadedFile, index) => {
      const { file } = uploadedFile;
      try {
        let text = '';
        if (file.type === 'text/plain') {
          text = await file.text();
        } else if (file.type === 'application/pdf') {
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pageTexts = await Promise.all(
            Array.from({ length: pdf.numPages }, (_, i) => i + 1).map(async (pageNumber) => {
              const page = await pdf.getPage(pageNumber);
              const textContent = await page.getTextContent();
              return textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
            })
          );
          text = pageTexts.join('\n\n');
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          text = result.value;
        }

        if (!text.trim()) {
            throw new Error("Extracted text is empty. The document might be an image-only PDF or corrupted.");
        }

        // Mark as ready on success
        updatedFilesState[index] = { ...uploadedFile, status: FileStatus.Ready, errorMessage: undefined };
        return `--- Document: ${file.name} ---\n${text}\n--- End of Document: ${file.name} ---\n\n`;

      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        allFilesParsedSuccessfully = false;
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred during parsing.';
        // Mark as error on failure
        updatedFilesState[index] = { ...uploadedFile, status: FileStatus.Error, errorMessage: `Failed to parse: ${errorMessage}` };
        return null;
      }
    });
    
    const fileContents = (await Promise.all(fileProcessingPromises)).filter((content): content is string => content !== null);
    
    // Perform a single state update after all files are processed
    setFiles(updatedFilesState);
    setIsParsing(false);

    if (allFilesParsedSuccessfully) {
      setFileContext(fileContents.join(''));
      setIsReadyForChat(true);
    }
    // If not successful, the app remains on the FileUpload view, now showing the error messages.
  }, [files]);

  const handleReset = () => {
    setFiles([]);
    setIsReadyForChat(false);
    setFileContext('');
    setIsParsing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-800 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Intelligent Document Q&A
          </h1>
          <p className="text-slate-400 mt-2 text-lg">
            Upload your documents and get instant answers.
          </p>
        </header>

        <main className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-slate-900/50 ring-1 ring-white/10">
          {isParsing ? (
             <div className="flex flex-col items-center justify-center p-20 text-center">
                <SpinnerIcon className="w-12 h-12 text-purple-400 animate-spin" />
                <h2 className="mt-4 text-xl font-semibold text-slate-200">Analyzing Documents...</h2>
                <p className="mt-1 text-slate-400">Extracting text and preparing for Q&A.</p>
             </div>
          ) : !isReadyForChat ? (
            <FileUpload 
              files={files} 
              setFiles={setFiles} 
              onStartAnalysis={handleStartAnalysis}
              isAnalyzing={isParsing} 
            />
          ) : (
            <ChatView 
              fileContext={fileContext} 
              files={files.filter(f => f.status === FileStatus.Ready)} 
              onReset={handleReset} 
            />
          )}
        </main>
        
        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>Powered by Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
