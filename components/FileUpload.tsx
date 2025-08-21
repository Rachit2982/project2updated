import React, { useState } from 'react';
import { UploadedFile, FileStatus } from '../types';
import { UploadIcon, FileIcon, ErrorCircleIcon, TrashIcon } from './icons/Icons';

interface FileUploadProps {
  files: UploadedFile[];
  setFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  onStartAnalysis: () => void;
  isAnalyzing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ files, setFiles, onStartAnalysis, isAnalyzing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || isAnalyzing) return;

    const newFiles: UploadedFile[] = Array.from(fileList)
      .filter(file => ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'].includes(file.type))
      .map(file => ({
        id: `${file.name}-${file.lastModified}-${file.size}`,
        file,
        status: FileStatus.Queued,
      }));

    // Prevent adding duplicates
    setFiles(prevFiles => {
        const existingIds = new Set(prevFiles.map(f => f.id));
        const uniqueNewFiles = newFiles.filter(f => !existingIds.has(f.id));
        return [...prevFiles, ...uniqueNewFiles];
    });
  };

  const removeFile = (id: string) => {
    setFiles(prevFiles => prevFiles.filter(f => f.id !== id));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAnalyzing) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset input value to allow re-uploading the same file
    e.target.value = '';
  };

  return (
    <div className="p-6 sm:p-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-colors duration-300 ${isDragging ? 'border-purple-500 bg-purple-500/10' : 'border-slate-600 hover:border-slate-500'}`}
      >
        <input
          type="file"
          id="file-upload"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".pdf,.docx,.txt"
          multiple
          onChange={handleFileChange}
          disabled={isAnalyzing}
        />
        <div className="flex flex-col items-center justify-center space-y-4 text-slate-400 pointer-events-none">
          <UploadIcon className="w-12 h-12" />
          <p className="font-semibold text-slate-300">
            <label htmlFor="file-upload" className="text-purple-400 hover:underline cursor-pointer pointer-events-auto">Click to upload</label> or drag and drop
          </p>
          <p className="text-sm">PDF, DOCX, or TXT</p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="font-semibold text-slate-300">Uploaded Documents</h3>
          {files.map(uploadedFile => (
            <div key={uploadedFile.id} className="bg-slate-700/50 p-3 rounded-lg flex items-center gap-4">
              <FileIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />
              <div className="flex-grow min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{uploadedFile.file.name}</p>
                 {uploadedFile.status === FileStatus.Error && (
                    <p className="text-xs text-red-400 mt-1 truncate" title={uploadedFile.errorMessage}>
                        {uploadedFile.errorMessage}
                    </p>
                )}
              </div>
              <div className="flex-shrink-0 flex items-center gap-3">
                {uploadedFile.status === FileStatus.Error && <ErrorCircleIcon className="w-5 h-5 text-red-400" />}
                <button 
                  onClick={() => removeFile(uploadedFile.id)} 
                  disabled={isAnalyzing}
                  className="text-slate-500 hover:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  aria-label={`Remove ${uploadedFile.file.name}`}
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button
          onClick={onStartAnalysis}
          disabled={files.length === 0 || isAnalyzing}
          className="px-6 py-3 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-purple-900/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-purple-500"
        >
          {isAnalyzing ? 'Analyzing...' : 'Start Q&A'}
        </button>
      </div>
    </div>
  );
};

export default FileUpload;
