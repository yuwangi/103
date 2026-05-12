# 在线聊天室应用

一个基于 React + TypeScript + Tailwind CSS 前端，Node.js + Express + Socket.IO 后端，PostgreSQL 数据库的现代化实时聊天室应用。支持 Docker Compose 一键部署。

## ✨ 功能特性

- 🔐 **用户认证**：注册和登录功能，JWT 令牌认证
- 💬 **实时消息**：基于 WebSocket (Socket.IO) 的实时消息传递
- 👥 **在线用户**：实时显示在线用户列表
- 📝 **正在输入**：实时显示其他用户的输入状态
- 💾 **消息持久化**：消息存储在 PostgreSQL 数据库中
- 🎨 **现代化 UI**：使用 Tailwind CSS 构建的美观界面
- 🐳 **Docker 支持**：一键启动完整应用栈

## 🛠 技术栈

### 前端
- **React 18**: 现代化的 UI 框架
- **TypeScript**: 类型安全的 JavaScript
- **Tailwind CSS**: 实用优先的 CSS 框架
- **Socket.IO Client**: WebSocket 客户端
- **Vite**: 快速的构建工具

### 后端
- **Node.js + Express**: Web 服务器框架
- **TypeScript**: 统一的开发体验
- **Socket.IO**: 实时双向通信
- **Prisma**: 现代化的 ORM 工具
- **JWT**: 用户认证
- **bcryptjs**: 密码加密

### 数据库
- **PostgreSQL 15**: 可靠的关系型数据库

### 部署
- **Docker**: 容器化
- **Docker Compose**: 多容器编排
- **Nginx**: 前端静态文件服务器

## 📦 项目结构

```
/
├── frontend/                 # React 前端应用
│   ├── src/
│   │   ├── components/      # React 组件
│   │   │   ├── LoginForm.tsx
│   │   │   ├── ChatRoom.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── UserList.tsx
│   │   ├── services/        # API 和 WebSocket 服务
│   │   │   ├── auth.ts
│   │   │   ├── socket.ts
│   │   │   └── message.ts
│   │   ├── types/           # TypeScript 类型定义
│   │   ├── utils/           # 工具函数
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── backend/                  # Node.js 后端应用
│   ├── src/
│   │   ├── routes/          # API 路由
│   │   │   ├── auth.ts      # 认证路由
│   │   │   └── messages.ts  # 消息路由
│   │   ├── socket/          # Socket.IO 处理器
│   │   │   └── handlers.ts
│   │   ├── middleware/      # 中间件
│   │   │   └── auth.ts
│   │   └── server.ts        # 服务器入口
│   ├── prisma/
│   │   ├── schema.prisma    # 数据库模型
│   │   └── migrations/      # 数据库迁移
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml        # Docker Compose 配置
└── README.md                 # 项目文档
```

## 🚀 快速开始

### 前置要求

- Docker 20.10+
- Docker Compose 2.0+

> [!IMPORTANT]
> **端口说明**: 由于 macOS 系统服务可能占用端口 5000，本项目后端使用端口 **5001**。  
> 如遇端口冲突，请查看故障排查部分。

### 一键启动

1. **进入项目目录**
```bash
# 进入项目目录
cd /path/to/project
```

2. **启动所有服务**
```bash
docker-compose up -d
```

这将启动三个服务：
- **database**: PostgreSQL 数据库（端口 5432）
- **backend**: Node.js 后端服务器（端口 5001，内部端口 5000）
- **frontend**: React 前端应用（端口 3000）

3. **访问应用**

打开浏览器访问：[http://localhost:3000](http://localhost:3000)

后端 API：[http://localhost:5001](http://localhost:5001)

4. **查看日志**
```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

5. **停止服务**
```bash
docker-compose down
```

6. **停止并删除数据**
```bash
docker-compose down -v
```

## 💻 本地开发

如果你想在本地开发环境中运行（不使用 Docker）：

### 后端开发

1. **安装依赖**
```bash
cd backend
npm install
```

2. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库连接
```

3. **启动数据库**（使用 Docker）
```bash
docker run -d \
  --name chat-postgres \
  -e POSTGRES_USER=chatuser \
  -e POSTGRES_PASSWORD=chatpass \
  -e POSTGRES_DB=chatdb \
  -p 5432:5432 \
  postgres:15-alpine
```

4. **运行数据库迁移**
```bash
npm run prisma:generate
npx prisma migrate dev
```

5. **启动开发服务器**
```bash
npm run dev
```

后端将运行在 [http://localhost:5000](http://localhost:5000)

### 前端开发

1. **安装依赖**
```bash
cd frontend
npm install
```

2. **配置环境变量**
```bash
# 确保 .env 文件存在并配置正确
echo "VITE_API_URL=http://localhost:5000" > .env
```

3. **启动开发服务器**
```bash
npm run dev
```

前端将运行在 [http://localhost:3000](http://localhost:3000)

## 🔧 环境变量配置

### 后端环境变量 (`backend/.env`)

```env
DATABASE_URL=postgresql://chatuser:chatpass@database:5432/chatdb?schema=public
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=5000
NODE_ENV=production
CORS_ORIGIN=http://localhost:3000
```

### 前端环境变量 (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5001
```

> [!NOTE]
> 后端内部运行在端口 5000，但通过 Docker 映射到主机的 5001 端口。

## 🔒 安全注意事项

⚠️ **生产环境部署前请务必修改以下配置**：

1. **JWT 密钥**: 在 `docker-compose.yml` 和 `backend/.env` 中修改 `JWT_SECRET`
2. **数据库密码**: 修改 `POSTGRES_PASSWORD` 为强密码
3. **CORS 配置**: 根据实际域名配置 `CORS_ORIGIN`
4. **HTTPS**: 生产环境建议使用 HTTPS

## 🐛 故障排查

### 服务无法启动

1. **检查端口占用**
```bash
# 检查端口占用情况
lsof -i :3000
lsof -i :5000
lsof -i :5432
```

2. **查看服务日志**
```bash
docker-compose logs -f [service-name]
```

3. **重新构建镜像**
```bash
docker-compose build --no-cache
docker-compose up -d
```

### 数据库连接失败

1. **等待数据库完全启动**（约 10-15 秒）
2. **检查数据库健康状态**
```bash
docker-compose ps
```

### 前后端连接失败

1. **检查 CORS 配置**：确保后端允许前端域名
2. **检查 API URL**：确保前端正确配置了后端地址


## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

你的名字

---

**享受聊天吧！** 🎉