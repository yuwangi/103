import { AuthResponse } from '../types';
import { errorHandler, DetailedError } from '../utils/errorHandler';
import { logger } from '../utils/logger';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const authService = {
  async register(username: string, password: string): Promise<AuthResponse> {
    try {
      logger.info('尝试注册用户', { username });
      
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const detailedError = await errorHandler.handleFetchError(
          response,
          '用户注册'
        );
        throw detailedError;
      }

      const data = await response.json();
      logger.info('用户注册成功', { username });
      return data;
    } catch (error) {
      if ((error as DetailedError).type) {
        // 已经是DetailedError，直接抛出
        throw error;
      }
      // 处理其他类型的错误
      const detailedError = await errorHandler.handleFetchError(
        error,
        '用户注册'
      );
      throw detailedError;
    }
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    try {
      logger.info('尝试登录', { username });
      
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const detailedError = await errorHandler.handleFetchError(
          response,
          '用户登录'
        );
        throw detailedError;
      }

      const data = await response.json();
      logger.info('登录成功', { username });
      return data;
    } catch (error) {
      if ((error as DetailedError).type) {
        throw error;
      }
      const detailedError = await errorHandler.handleFetchError(
        error,
        '用户登录'
      );
      throw detailedError;
    }
  },

  saveToken(token: string): void {
    localStorage.setItem('token', token);
    logger.debug('Token已保存');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  removeToken(): void {
    localStorage.removeItem('token');
    logger.debug('Token已移除');
  },

  saveUser(user: { id: number; username: string }): void {
    localStorage.setItem('user', JSON.stringify(user));
    logger.debug('用户信息已保存', { userId: user.id });
  },

  getUser(): { id: number; username: string } | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  removeUser(): void {
    localStorage.removeItem('user');
    logger.debug('用户信息已移除');
  },

  logout(): void {
    this.removeToken();
    this.removeUser();
    logger.info('用户已登出');
  },
};
