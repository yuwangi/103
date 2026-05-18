export interface User {
  id: number;
  username: string;
}

export interface Message {
  id: number;
  content: string;
  user: User;
  createdAt: Date | string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SocketMessage {
  id: number;
  content: string;
  user: User;
  createdAt: Date | string;
}

export interface SystemMessage {
  username?: string;
  message: string;
}
