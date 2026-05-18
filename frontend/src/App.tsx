import { useState, useEffect } from 'react';
import { LoginForm } from './components/LoginForm';
import { ChatRoom } from './components/ChatRoom';
import { ToastContainer } from './components/Toast';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { authService } from './services/auth';
import { User } from './types';
import { DetailedError } from './utils/errorHandler';

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    // 检查是否已登录
    const savedToken = authService.getToken();
    const savedUser = authService.getUser();
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(savedUser);
    }
  }, []);

  const handleLogin = async (username: string, password: string) => {
    setError(null);
    setLoading(true);

    try {
      const response = await authService.login(username, password);
      authService.saveToken(response.token);
      authService.saveUser(response.user);
      setToken(response.token);
      setUser(response.user);
      toast.success(`欢迎回来，${response.user.username}！`);
    } catch (err) {
      const detailedError = err as DetailedError;
      const errorMessage = detailedError.userMessage || '登录失败';
      setError(errorMessage);
      toast.error(errorMessage);
      
      // 如果有详细信息，记录到控制台
      if (detailedError.details) {
        console.error('登录错误详情:', detailedError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (username: string, password: string) => {
    setError(null);
    setLoading(true);

    try {
      const response = await authService.register(username, password);
      authService.saveToken(response.token);
      authService.saveUser(response.user);
      setToken(response.token);
      setUser(response.user);
      toast.success(`注册成功！欢迎，${response.user.username}！`);
    } catch (err) {
      const detailedError = err as DetailedError;
      const errorMessage = detailedError.userMessage || '注册失败';
      setError(errorMessage);
      toast.error(errorMessage);
      
      if (detailedError.details) {
        console.error('注册错误详情:', detailedError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setError(null);
    toast.info('您已安全退出');
  };

  if (!user || !token) {
    return (
      <LoginForm
        onLogin={handleLogin}
        onRegister={handleRegister}
        error={error}
        loading={loading}
      />
    );
  }

  return <ChatRoom user={user} token={token} onLogout={handleLogout} />;
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
      <ToastContainer />
    </ToastProvider>
  );
}

export default App;

