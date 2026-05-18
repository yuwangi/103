import { useState, useRef, useEffect } from 'react';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

export const MessageInput = ({ onSendMessage, onTyping, disabled = false }: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // 自动聚焦输入框
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);

    // 管理输入状态
    if (value.trim() && !isTyping) {
      setIsTyping(true);
      onTyping(true);
    }

    // 清除之前的超时
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // 设置新的超时
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTyping(false);
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedMessage = message.trim();
    if (trimmedMessage && !disabled) {
      onSendMessage(trimmedMessage);
      setMessage('');
      setIsTyping(false);
      onTyping(false);
      
      // 清除超时
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // 重新聚焦输入框
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-white/50 bg-white/40 backdrop-blur-md p-4">
      <div className="flex items-center space-x-3">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="输入消息..."
            className="w-full pl-4 pr-32 py-3 bg-white/60 border border-white/50 rounded-xl focus:bg-white/90 focus:ring-4 focus:ring-primary-100 focus:border-primary-400 outline-none resize-none transition-all duration-200 shadow-inner text-slate-700 placeholder:text-slate-400"
            rows={1}
            disabled={disabled}
            maxLength={1000}
            style={{
              minHeight: '50px',
              maxHeight: '120px',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = '50px';
              target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
            }}
          />
          <div className="absolute right-3 bottom-3 flex items-center space-x-3 text-xs text-slate-400 font-medium">
            <span>{message.length}/1000</span>
            <div className="hidden sm:flex items-center space-x-1 opacity-70">
              <kbd className="bg-slate-200 px-1.5 py-0.5 rounded text-[10px]">Enter</kbd>
              <span>发送</span>
            </div>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="btn-primary h-[50px] w-[50px] sm:w-auto sm:px-6 rounded-xl flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed group"
          title="发送消息"
        >
          <svg className="w-5 h-5 sm:mr-2 transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span className="hidden sm:inline font-bold">发送</span>
        </button>
      </div>
    </form>
  );
};
