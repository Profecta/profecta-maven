import React from 'react';
import { Loader } from 'lucide-react';

interface Message {
  role: 'user' | 'bot';
  content: string;
  isTyping?: boolean;
  isIntermediate?: boolean;
}

interface MessageRendererProps {
  message: Message;
}

export const MessageRenderer: React.FC<MessageRendererProps> = ({ message }) => {
  // Handle intermediate/thinking messages
  if (message.isIntermediate || message.isTyping) {
    return (
      <div className="flex items-center gap-2 text-secondary animate-pulse">
        <Loader className="w-4 h-4 animate-spin" />
        <span className="text-sm italic">{message.content || 'Maven is thinking...'}</span>
      </div>
    );
  }

  // Clean and format the content
  const formatContent = (content: string): string[] => {
    if (!content) return [''];
    
    // Remove markdown and HTML
    let cleaned = content
      .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
      .replace(/\*(.*?)\*/g, '$1') // Italic
      .replace(/#{1,6}\s*/g, '') // Headers
      .replace(/`(.*?)`/g, '$1') // Code
      .replace(/<[^>]*>/g, '') // HTML tags
      .replace(/\\n/g, '\n') // Escaped newlines
      .trim();

    // Split into paragraphs - try multiple splitting methods
    let paragraphs = cleaned.split(/\n\s*\n/).filter(p => p.trim());
    
    // If no double newlines, try single newlines
    if (paragraphs.length === 1) {
      paragraphs = cleaned.split('\n').filter(p => p.trim());
    }
    
    // If still one long block, split by sentences for readability
    if (paragraphs.length === 1 && cleaned.length > 200) {
      const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(s => s.trim());
      paragraphs = [];
      let currentParagraph = '';
      
      for (const sentence of sentences) {
        if (currentParagraph.length + sentence.length > 150 && currentParagraph) {
          paragraphs.push(currentParagraph.trim());
          currentParagraph = sentence;
        } else {
          currentParagraph += (currentParagraph ? ' ' : '') + sentence;
        }
      }
      
      if (currentParagraph) {
        paragraphs.push(currentParagraph.trim());
      }
    }

    return paragraphs.filter(p => p.trim());
  };

  const paragraphs = formatContent(message.content);

  return (
    <div className={`space-y-3 ${message.role === 'user' ? 'text-background' : 'text-primary'}`}>
      {paragraphs.map((paragraph, index) => (
        <p 
          key={index} 
          className={`leading-relaxed ${message.role === 'bot' ? 'pl-4' : ''}`}
          style={{ textIndent: message.role === 'bot' ? '0' : undefined }}
        >
          {paragraph}
        </p>
      ))}
    </div>
  );
};