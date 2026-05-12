import { useRef, useEffect } from 'react';
import { Message, User } from '../types';
import { formatTime } from '../utils/format';

interface MessageListProps {
  messages: Message[];
  currentUser: User | null;
  typingUser: string | null;
}

export const MessageList = ({ messages, currentUser, typingUser }: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 生成用户头像颜色 - 使用更明亮现代的颜色
  const getAvatarColor = (username: string) => {
    const colors = [
      'from-blue-400 to-cyan-500',
      'from-violet-400 to-fuchsia-500',
      'from-pink-400 to-rose-500',
      'from-emerald-400 to-teal-500',
      'from-amber-400 to-orange-500',
      'from-indigo-400 to-purple-500',
    ];
    const index = username.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-500/70">
          <div className="bg-white/40 backdrop-blur-md rounded-2xl p-8 mb-4 border border-white/50 shadow-sm animate-float">
            <svg className="w-16 h-16 text-primary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-lg font-medium text-slate-600">暂无消息</p>
          <p className="text-sm mt-2 text-slate-500">发送第一条消息开始聊天吧！</p>
        </div>
      ) : (
        <>
          {messages.map((message, index) => {
            const isOwnMessage = currentUser && message.user.id === currentUser.id;
            const prevMessage = index > 0 ? messages[index - 1] : null;
            const showAvatar = !prevMessage || prevMessage.user.id !== message.user.id;
            const isConsecutive = prevMessage && prevMessage.user.id === message.user.id;
            
            return (
              <div
                key={message.id}
                className={`flex items-end gap-2 ${isOwnMessage ? 'flex-row-reverse' : ''} ${
                  isConsecutive ? 'mt-1' : 'mt-4'
                }`}
              >
                {/* 头像区域 */}
                {!isOwnMessage && (
                  <div className={`w-9 h-9 flex-shrink-0 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                    <div className={`w-full h-full bg-gradient-to-br ${getAvatarColor(message.user.username)} rounded-full flex items-center justify-center shadow-md`}>
                      <span className="text-white font-semibold text-sm">
                        {message.user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-[80%]`}>
                  {/* 用户名 */}
                  {!isOwnMessage && showAvatar && (
                    <span className="text-xs font-bold text-slate-500 mb-1 ml-1">
                      {message.user.username}
                    </span>
                  )}
                  
                  {/* 消息气泡 */}
                  <div className={`message-bubble inline-block max-w-md ${isOwnMessage ? 'message-sent' : 'message-received'}`}>
                    <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                  
                  {/* 时间戳 */}
                  <span className={`text-[10px] text-slate-400/80 mt-1 px-1 ${isOwnMessage ? 'text-right' : 'text-left'}`}>
                    {formatTime(message.createdAt)}
                  </span>
                </div>
                
                {/* 自己的消息占位 */}
                {isOwnMessage && (
                  <div className="w-9 h-9 flex-shrink-0 opacity-0"></div>
                )}
              </div>
            );
          })}
          
          {/* 正在输入指示器 */}
          {typingUser && (
            <div className="flex items-center gap-2 ml-12 mt-2">
              <div className="flex gap-1 bg-white/60 backdrop-blur-sm px-4 py-2.5 rounded-2xl border border-white/50 shadow-sm">
                <div className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-xs font-medium text-slate-500 animate-pulse">{typingUser} 正在输入...</span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </>
      )}
    </div>
  );
};
