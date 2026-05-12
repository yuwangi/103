FROM node:20-bullseye

# 避免安装过程中的交互提示
ENV DEBIAN_FRONTEND=noninteractive

# 安装 PostgreSQL 和基础工具
RUN apt-get update && apt-get install -y \
    postgresql \
    postgresql-contrib \
    git \
    curl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 复制整个仓库代码
COPY repo/ .

# 配置 PostgreSQL
# 注意：在 Docker 构建过程中启动服务需要特殊处理，通常在 entrypoint 中启动
# 这里我们先准备好数据库目录
USER postgres
RUN /etc/init.d/postgresql start && \
    psql --command "CREATE USER chatuser WITH SUPERUSER PASSWORD 'chatpass';" && \
    createdb -O chatuser chatdb
USER root

# 设置环境变量
ENV DATABASE_URL="postgresql://chatuser:chatpass@localhost:5432/chatdb?schema=public"
ENV JWT_SECRET="super_secret_dev_key_123"
ENV PORT=18889
ENV VITE_API_URL="http://localhost:18889"
ENV CORS_ORIGIN="http://localhost:18888"
ENV NODE_ENV=development

# 安装依赖
# 后端
RUN cd backend && npm install && npx prisma generate
# 前端
RUN cd frontend && npm install && npm run build

# 创建自启动脚本
RUN echo '#!/bin/bash\n\
set -e\n\
echo "🎬 Starting PostgreSQL..."\n\
service postgresql start\n\
\n\
echo "📂 Running Database Migrations..."\n\
cd /app/backend\n\
npx prisma migrate deploy\n\
\n\
echo "🚀 Starting Backend Server on port 18889..."\n\
npm run dev & \n\
\n\
echo "🌐 Starting Frontend Server on port 18888..."\n\
cd /app/frontend\n\
# 使用 vite 启动并指定端口\n\
npx vite --port 18888 --host\n\
' > /app/start.sh && chmod +x /app/start.sh

# 暴露非标准端口
EXPOSE 18888 18889

# 默认启动命令
CMD ["/app/start.sh"]
