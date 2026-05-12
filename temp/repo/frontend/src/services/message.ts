import { Message } from '../types';
import { errorHandler, DetailedError } from '../utils/errorHandler';
import { logger } from '../utils/logger';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const messageService = {
  async getMessages(token: string, limit = 50, offset = 0): Promise<Message[]> {
    try {
      logger.debug('获取历史消息', { limit, offset });
      
      const response = await fetch(
        `${API_URL}/api/messages?limit=${limit}&offset=${offset}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const detailedError = await errorHandler.handleFetchError(
          response,
          '获取历史消息'
        );
        throw detailedError;
      }

      const data = await response.json();
      logger.info('历史消息加载成功', { count: data.length });
      return data;
    } catch (error) {
      if ((error as DetailedError).type) {
        throw error;
      }
      const detailedError = await errorHandler.handleFetchError(
        error,
        '获取历史消息'
      );
      throw detailedError;
    }
  },
};
