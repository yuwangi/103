import { useState, useEffect } from 'react';
import { Header } from './Header';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { MessageSkeleton } from './MessageSkeleton';
import { UserList } from './UserList';
import { useToast } from '../contexts/ToastContext';
import { Message, User, SocketMessage } from '../types';
import { socketService } from '../services/socket';
import { messageService } from '../services/message';
import { authService } from '../services/auth';
import { DetailedError } from '../utils/errorHandler';
import { logger } from '../utils/logger';

interface ChatRoomProps {
  user: User;
  token: string;
  onLogout: () => void;
}

export const ChatRoom = ({ user, token, onLogout }: ChatRoomProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    // 连接 WebSocket
    logger.info('正在连接WebSocket');
    socketService.connect(token);

    // 设置事件监听器
    socketService.onConnect(() => {
      logger.info('WebSocket已连接');
      setConnected(true);
      setConnectionError(null);
      toast.success('已连接到聊天室');
      loadMessages();
    });

    socketService.onDisconnect(() => {
      logger.warn('WebSocket已断开');
      setConnected(false);
      toast.warning('连接已断开，正在重新连接...');
    });

    socketService.onWelcome((data) => {
      logger.info('收到欢迎消息', data);
    });

    socketService.onNewMessage((message: SocketMessage) => {
      setMessages((prev) => [...prev, message as Message]);
    });

    socketService.onUserJoined((data) => {
      logger.info('用户加入', data);
      toast.info(`${data.username || '新用户'} 加入了聊天室`);
    });

    socketService.onUserLeft((data) => {
      logger.info('用户离开', data);
      toast.info(`${data.username || '用户'} 离开了聊天室`);
    });

    socketService.onOnlineUsers((users) => {
      logger.debug('在线用户更新', { count: users.length });
      setOnlineUsers(users);
    });

    socketService.onUserTyping((data) => {
      if (data.isTyping) {
        setTypingUser(data.username);
        
        // 清除之前的超时
        if (typingTimeout) {
          clearTimeout(typingTimeout);
        }
        
        // 3秒后自动清除输入状态
        const timeout = setTimeout(() => {
          setTypingUser(null);
        }, 3000);
        
        setTypingTimeout(timeout);
      } else {
        setTypingUser(null);
        if (typingTimeout) {
          clearTimeout(typingTimeout);
        }
      }
    });

    socketService.onError((data) => {
      logger.error('Socket错误', data);
      setConnectionError(data.message);
      toast.error(`连接错误: ${data.message}`);
    });

    // 清理函数
    return () => {
      socketService.disconnect();
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [token]);

  const loadMessages = async () => {
    try {
      setLoadingMessages(true);
      logger.debug('开始加载历史消息');
      const historyMessages = await messageService.getMessages(token);
      setMessages(historyMessages);
      logger.info('历史消息加载成功', { count: historyMessages.length });
    } catch (error) {
      const detailedError = error as DetailedError;
      logger.error('加载消息失败', detailedError);
      setConnectionError(detailedError.userMessage);
      toast.error(`加载消息失败: ${detailedError.userMessage}`);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = (content: string) => {
    socketService.sendMessage(content);
    logger.debug('发送消息', { length: content.length });
  };

  const handleTyping = (isTyping: boolean) => {
    socketService.sendTyping(isTyping);
  };

  const handleLogout = () => {
    socketService.disconnect();
    authService.logout();
    onLogout();
  };

  const handleRetryConnection = () => {
    setConnectionError(null);
    toast.info('正在重新连接...');
    socketService.disconnect();
    socketService.connect(token);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden relative">
      <Header user={user} onlineCount={onlineUsers.length} onLogout={handleLogout} />
      
      <div className="flex-1 flex overflow-hidden max-w-7xl mx-auto w-full px-4 pb-4 gap-4">
        {/* 主要聊天区域 */}
        <div className="flex-1 flex flex-col glass-card rounded-2xl overflow-auto shadow-2xl bg-white/60">
          {!connected && (
            <div className="bg-amber-50/90 backdrop-blur-sm border-b border-amber-200 px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center text-sm text-amber-800 font-medium">
                <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {connectionError || '正在连接服务器...'}
              </div>
              {connectionError && (
                <button
                  onClick={handleRetryConnection}
                  className="text-xs bg-amber-500 text-white px-3 py-1.5 rounded-lg hover:bg-amber-600 transition-colors shadow-sm font-medium"
                >
                  重试连接
                </button>
              )}
            </div>
          )}
          
          <div className="flex-1 overflow-auto relative">
            {loadingMessages ? (
              <MessageSkeleton />
            ) : (
              <MessageList 
                messages={messages} 
                currentUser={user}
                typingUser={typingUser}
              />
            )}
          </div>
          
          <MessageInput 
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            disabled={!connected}
          />
        </div>
        
        {/* 右侧用户列表 - 桌面端显示 */}
        <div className="hidden md:block w-72 glass-card rounded-2xl overflow-hidden bg-white/60">
          <UserList users={onlineUsers} />
        </div>
      </div>
    </div>
  );
};
