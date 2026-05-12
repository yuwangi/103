import { logger } from './logger';

/**
 * 错误类型枚举
 */
export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',         // 网络连接问题
  AUTH_ERROR = 'AUTH_ERROR',               // 认证失败
  VALIDATION_ERROR = 'VALIDATION_ERROR',   // 数据验证失败
  SERVER_ERROR = 'SERVER_ERROR',           // 服务器错误
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',         // 请求超时
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',         // 未知错误
}

/**
 * 详细错误信息接口
 */
export interface DetailedError {
  type: ErrorType;
  message: string;
  userMessage: string;
  statusCode?: number;
  errorCode?: string;
  details?: any;
  timestamp: string;
}

/**
 * 错误处理工具类
 */
class ErrorHandler {
  /**
   * 检测网络连接状态
   */
  private isOnline(): boolean {
    return navigator.onLine;
  }

  /**
   * 根据HTTP状态码确定错误类型
   */
  private getErrorTypeFromStatus(status: number): ErrorType {
    if (status >= 400 && status < 500) {
      if (status === 401 || status === 403) {
        return ErrorType.AUTH_ERROR;
      }
      if (status === 400 || status === 422) {
        return ErrorType.VALIDATION_ERROR;
      }
    }
    if (status >= 500) {
      return ErrorType.SERVER_ERROR;
    }
    return ErrorType.UNKNOWN_ERROR;
  }

  /**
   * 生成用户友好的错误提示
   */
  private getUserFriendlyMessage(type: ErrorType, statusCode?: number, originalMessage?: string): string {
    switch (type) {
      case ErrorType.NETWORK_ERROR:
        return '网络连接失败，请检查您的网络设置';
      case ErrorType.TIMEOUT_ERROR:
        return '请求超时，请稍后重试';
      case ErrorType.AUTH_ERROR:
        if (statusCode === 401) {
          return '登录已过期，请重新登录';
        }
        if (statusCode === 403) {
          return '没有权限执行此操作';
        }
        return '认证失败，请检查您的凭证';
      case ErrorType.VALIDATION_ERROR:
        return originalMessage || '输入的数据不符合要求，请检查后重试';
      case ErrorType.SERVER_ERROR:
        return '服务器出现问题，请稍后重试';
      case ErrorType.UNKNOWN_ERROR:
      default:
        return originalMessage || '发生未知错误，请稍后重试';
    }
  }

  /**
   * 处理fetch错误
   */
  async handleFetchError(error: any, context: string): Promise<DetailedError> {
    logger.error(`错误发生在 ${context}`, error);

    const timestamp = new Date().toISOString();

    // 检查是否是网络错误
    if (!this.isOnline()) {
      const detailedError: DetailedError = {
        type: ErrorType.NETWORK_ERROR,
        message: '网络未连接',
        userMessage: '网络连接失败，请检查您的网络设置',
        timestamp,
      };
      logger.error('网络错误', detailedError);
      return detailedError;
    }

    // 检查是否是TypeError (通常是网络问题)
    if (error instanceof TypeError) {
      const detailedError: DetailedError = {
        type: ErrorType.NETWORK_ERROR,
        message: error.message,
        userMessage: '无法连接到服务器，请检查网络或稍后重试',
        timestamp,
      };
      logger.error('网络连接错误', detailedError);
      return detailedError;
    }

    // 检查是否是Response对象
    if (error instanceof Response) {
      const statusCode = error.status;
      const errorType = this.getErrorTypeFromStatus(statusCode);
      
      let errorMessage = '请求失败';
      let errorCode: string | undefined;
      let details: any;

      try {
        const errorData = await error.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
        errorCode = errorData.code;
        details = errorData;
      } catch {
        errorMessage = error.statusText || errorMessage;
      }

      const detailedError: DetailedError = {
        type: errorType,
        message: errorMessage,
        userMessage: this.getUserFriendlyMessage(errorType, statusCode, errorMessage),
        statusCode,
        errorCode,
        details,
        timestamp,
      };

      // 特殊处理登录时的401错误
      if (context.includes('登录') && statusCode === 401) {
        detailedError.userMessage = '用户名或密码错误，请检查后重试';
      }

      logger.error(`HTTP错误 ${statusCode}`, detailedError);
      return detailedError;
    }

    // 检查是否是Error对象
    if (error instanceof Error) {
      const detailedError: DetailedError = {
        type: ErrorType.UNKNOWN_ERROR,
        message: error.message,
        userMessage: this.getUserFriendlyMessage(ErrorType.UNKNOWN_ERROR, undefined, error.message),
        timestamp,
      };
      logger.error('未知错误', detailedError);
      return detailedError;
    }

    // 其他类型的错误
    const detailedError: DetailedError = {
      type: ErrorType.UNKNOWN_ERROR,
      message: String(error),
      userMessage: this.getUserFriendlyMessage(ErrorType.UNKNOWN_ERROR),
      timestamp,
    };
    logger.error('未知错误类型', detailedError);
    return detailedError;
  }

  /**
   * 处理API响应错误
   */
  async handleApiResponse(response: Response, context: string): Promise<void> {
    if (!response.ok) {
      const error = await this.handleFetchError(response, context);
      throw error;
    }
  }

  /**
   * 创建详细错误对象
   */
  createError(type: ErrorType, message: string, options?: {
    statusCode?: number;
    errorCode?: string;
    details?: any;
  }): DetailedError {
    return {
      type,
      message,
      userMessage: this.getUserFriendlyMessage(type, options?.statusCode, message),
      statusCode: options?.statusCode,
      errorCode: options?.errorCode,
      details: options?.details,
      timestamp: new Date().toISOString(),
    };
  }
}

export const errorHandler = new ErrorHandler();
