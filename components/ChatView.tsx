
import React, { useState, useRef, useEffect } from 'react';
import { Message, MessageRole, UploadedFile, Source } from '../types';
import { askDocumentQuestion } from '../services/geminiService';
import { SendIcon, BotIcon, UserIcon, FileIcon, KnowledgeIcon } from './icons/Icons';

interface ChatViewProps {
  fileContext: string;
  files: UploadedFile[];
  onReset: () => void;
}

const SourceSnippet: React.FC<{ source: Source }> = ({ source }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mt-2 bg-slate-700/50 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left p-2 text-sm font-medium text-slate-300 hover:bg-slate-600/50 flex justify-between items-center"
      >
        <span>Source: {source.documentName}</span>
        <span className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : 'rotate-0'}`}>▼</span>
      </button>
      {isExpanded && (
        <div className="p-3 border-t border-slate-600">
          <p className="text-xs text-slate-400 whitespace-pre-wrap">{source.snippet}</p>
        </div>
      )}
    </div>
  );
};

const ChatView: React.FC<ChatViewProps> = ({ fileContext, files, onReset }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: MessageRole.Assistant,
      content: "I've reviewed your documents. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: MessageRole.User,
      content: input,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const { answer, sources, answerFromDocuments } = await askDocumentQuestion(input, fileContext, files.map(f => f.file.name));
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: MessageRole.Assistant,
        content: answer,
        sources: sources,
        answerFromDocuments: answerFromDocuments,
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: MessageRole.Assistant,
        content: 'An error occurred. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[75vh]">
       <div className="p-4 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-lg text-slate-200">Q&A Session</h3>
          <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
             <FileIcon className="w-4 h-4"/>
             <span>{files.length} document{files.length > 1 ? 's' : ''} loaded</span>
          </div>
        </div>
        <button
            onClick={onReset}
            className="text-sm text-slate-400 hover:text-white hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
        >
            Upload New
        </button>
      </div>

      <div className="flex-grow p-4 space-y-6 overflow-y-auto">
        {messages.map(message => (
          <div key={message.id} className={`flex items-start gap-3 ${message.role === MessageRole.User ? 'justify-end' : ''}`}>
            {message.role === MessageRole.Assistant && <div className="w-8 h-8 rounded-full bg-purple-500 flex-shrink-0 flex items-center justify-center"><BotIcon className="w-5 h-5" /></div>}
            
            <div className={`max-w-xl p-3 rounded-xl ${message.role === MessageRole.User ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
              <p className="whitespace-pre-wrap">{message.content}</p>
              
              {message.answerFromDocuments === false && (
                <div className="mt-3 pt-3 border-t border-slate-600 flex items-center gap-2 text-sm text-yellow-400">
                  <KnowledgeIcon className="w-5 h-5 flex-shrink-0" />
                  <span>Answered from general knowledge.</span>
                </div>
              )}

              {message.sources && message.sources.map((source, index) => (
                <SourceSnippet key={index} source={source} />
              ))}
            </div>

            {message.role === MessageRole.User && <div className="w-8 h-8 rounded-full bg-slate-600 flex-shrink-0 flex items-center justify-center"><UserIcon className="w-5 h-5"/></div>}
          </div>
        ))}
        {isLoading && (
            <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-500 flex-shrink-0 flex items-center justify-center"><BotIcon className="w-5 h-5"/></div>
                <div className="max-w-xl p-3 rounded-xl bg-slate-700 text-slate-200 rounded-bl-none">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse-fast"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse-fast animation-delay-200"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse-fast animation-delay-400"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-700">
        <form onSubmit={handleSendMessage} className="relative">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask a question about your documents..."
            className="w-full bg-slate-700 text-slate-200 rounded-full py-3 pl-5 pr-14 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-purple-600 text-white hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatView;