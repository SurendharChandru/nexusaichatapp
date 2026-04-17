import React, { useEffect, useRef } from 'react';
import { Sparkles, User, Copy, Check, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

// Renders message text with basic markdown: code blocks, inline code, bold, newlines
const MessageContent = ({ content }) => {
  // Handle code blocks
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="message-content space-y-1">
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          const lines = part.replace(/^```\w*\n?/, '').replace(/```$/, '');
          return (
            <pre key={i}><code>{lines}</code></pre>
          );
        }
        // Inline formatting
        const formatted = part
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
          .replace(/\n/g, '<br/>');
        return (
          <span key={i} dangerouslySetInnerHTML={{ __html: formatted }} />
        );
      })}
    </div>
  );
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/8 transition-all"
      title="Copy message"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

const TypingIndicator = () => (
  <div className="flex gap-4 py-3 animate-fade-in">
    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-500 to-purple-700 flex items-center justify-center shrink-0 mt-0.5">
      <Sparkles className="w-3.5 h-3.5 text-white" />
    </div>
    <div className="flex items-center gap-1.5 bg-white/5 border border-white/8 rounded-2xl rounded-tl-sm px-4 py-3">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>
  </div>
);

export default function ChatWindow({ messages, loading, error }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (messages.length === 0 && !loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500/20 to-purple-800/20 border border-accent-500/20 flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-accent-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white mb-2">How can I help you today?</h2>
          <p className="text-sm text-white/30 max-w-xs">
            Ask me anything — from coding and writing to analysis and creative ideas.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 max-w-md w-full">
          {[
            'Explain quantum computing simply',
            'Write a Python web scraper',
            'Suggest a healthy meal plan',
            'Help me debug my code',
          ].map((suggestion) => (
            <div
              key={suggestion}
              className="text-xs text-white/40 bg-white/4 border border-white/8 rounded-xl p-3 hover:bg-white/8 hover:text-white/60 cursor-default transition-all"
            >
              {suggestion}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-1">
        {messages.map((msg, idx) => (
          <div
            key={msg.id || idx}
            className={`group flex gap-3 py-2 message-animate ${
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div className="shrink-0 mt-0.5">
              {msg.role === 'assistant' ? (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-500 to-purple-700 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
              ) : (
                <div className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-white/60" />
                </div>
              )}
            </div>

            {/* Bubble */}
            <div className={`flex flex-col gap-1 max-w-[78%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-accent-600/80 text-white rounded-tr-sm'
                    : 'bg-white/6 border border-white/8 text-white/85 rounded-tl-sm'
                }`}
              >
                <MessageContent content={msg.content} />
              </div>
              <div className={`flex items-center gap-1 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className="text-[10px] text-white/20">
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
                <CopyButton text={msg.content} />
              </div>
            </div>
          </div>
        ))}

        {loading && <TypingIndicator />}

        {error && (
          <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-3 animate-fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
