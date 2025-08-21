
export enum FileStatus {
  Queued = 'Queued',
  Ready = 'Ready',
  Error = 'Error',
}

export interface UploadedFile {
  id: string;
  file: File;
  status: FileStatus;
  errorMessage?: string;
}

export enum MessageRole {
  User = 'user',
  Assistant = 'assistant',
}

export interface Source {
  snippet: string;
  documentName: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  sources?: Source[];
  answerFromDocuments?: boolean;
}