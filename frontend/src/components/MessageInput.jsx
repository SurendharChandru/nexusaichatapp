import React, { useState, useRef, useEffect } from 'react';
import { Send, Square } from 'lucide-react';

export default function MessageInput({ onSend, disabled, placeholder = 'Message NexusAI…' }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <div className="max-w-3xl mx-auto">
        <div className={`flex items-end gap-3 bg-white/6 border rounded-2xl px-4 py-3 transition-all ${
          disabled ? 'border-white/5 opacity-60' : 'border-white/12 focus-within:border-accent-500/40 focus-within:bg-white/8'
        }`}>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            rows={1}
            className="flex-1 bg-transparent text-white text-sm placeholder-white/25 resize-none focus:outline-none min-h-[24px] max-h-[180px] leading-6"
          />
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || disabled}
            className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
              value.trim() && !disabled
                ? 'bg-accent-600 hover:bg-accent-500 text-white shadow-md shadow-accent-600/30'
                : 'bg-white/8 text-white/20 cursor-not-allowed'
            }`}
          >
            {disabled ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
        <p className="text-center text-[10px] text-white/15 mt-2">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
