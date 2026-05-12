import { io, Socket } from 'socket.io-client';
import { SocketMessage, SystemMessage } from '../types';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string): Socket {
    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onConnect(callback: () => void): void {
    this.socket?.on('connect', callback);
  }

  onDisconnect(callback: () => void): void {
    this.socket?.on('disconnect', callback);
  }

  onWelcome(callback: (data: SystemMessage) => void): void {
    this.socket?.on('welcome', callback);
  }

  onNewMessage(callback: (message: SocketMessage) => void): void {
    this.socket?.on('new_message', callback);
  }

  onUserJoined(callback: (data: SystemMessage) => void): void {
    this.socket?.on('user_joined', callback);
  }

  onUserLeft(callback: (data: SystemMessage) => void): void {
    this.socket?.on('user_left', callback);
  }

  onOnlineUsers(callback: (users: string[]) => void): void {
    this.socket?.on('online_users', callback);
  }

  onUserTyping(callback: (data: { username: string; isTyping: boolean }) => void): void {
    this.socket?.on('user_typing', callback);
  }

  onError(callback: (data: { message: string }) => void): void {
    this.socket?.on('error', callback);
  }

  sendMessage(content: string): void {
    this.socket?.emit('send_message', { content });
  }

  sendTyping(isTyping: boolean): void {
    this.socket?.emit('typing', isTyping);
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
