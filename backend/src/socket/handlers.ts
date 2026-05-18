import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface UserSocket extends Socket {
  userId?: number;
  username?: string;
}

// 在线用户映射
const onlineUsers = new Map<number, { socketId: string; username: string }>();

export const setupSocketHandlers = (io: Server) => {
  io.use((socket: UserSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('认证失败：未提供令牌'));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'secret'
      ) as { userId: number };
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('认证失败：无效的令牌'));
    }
  });

  io.on('connection', async (socket: UserSocket) => {
    console.log(`用户连接: ${socket.id}`);

    if (!socket.userId) {
      socket.disconnect();
      return;
    }

    try {
      // 获取用户信息
      const user = await prisma.user.findUnique({
        where: { id: socket.userId },
        select: { id: true, username: true },
      });

      if (!user) {
        socket.disconnect();
        return;
      }

      socket.username = user.username;

      // 添加到在线用户列表
      onlineUsers.set(user.id, {
        socketId: socket.id,
        username: user.username,
      });

      // 广播在线用户列表
      io.emit('online_users', Array.from(onlineUsers.values()).map(u => u.username));

      // 发送欢迎消息
      socket.emit('welcome', {
        message: `欢迎 ${user.username} 加入聊天室！`,
      });

      // 广播用户加入消息
      socket.broadcast.emit('user_joined', {
        username: user.username,
        message: `${user.username} 加入了聊天室`,
      });

      // 监听发送消息事件
      socket.on('send_message', async (data: { content: string }) => {
        try {
          if (!socket.userId || !data.content?.trim()) {
            return;
          }

          // 保存消息到数据库
          const message = await prisma.message.create({
            data: {
              content: data.content.trim(),
              userId: socket.userId,
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                },
              },
            },
          });

          // 广播消息给所有用户
          io.emit('new_message', {
            id: message.id,
            content: message.content,
            user: message.user,
            createdAt: message.createdAt,
          });
        } catch (error) {
          console.error('发送消息错误:', error);
          socket.emit('error', { message: '消息发送失败' });
        }
      });

      // 监听正在输入事件
      socket.on('typing', (isTyping: boolean) => {
        socket.broadcast.emit('user_typing', {
          username: socket.username,
          isTyping,
        });
      });

      // 监听断开连接事件
      socket.on('disconnect', () => {
        console.log(`用户断开连接: ${socket.id}`);

        if (socket.userId) {
          onlineUsers.delete(socket.userId);

          // 广播在线用户列表
          io.emit('online_users', Array.from(onlineUsers.values()).map(u => u.username));

          // 广播用户离开消息
          io.emit('user_left', {
            username: socket.username,
            message: `${socket.username} 离开了聊天室`,
          });
        }
      });
    } catch (error) {
      console.error('Socket 连接错误:', error);
      socket.disconnect();
    }
  });
};
