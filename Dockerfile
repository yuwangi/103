# ============================================
# 全栈 Dockerfile — Node.js 后端 + Node.js 前端
# docker build -t app . && docker run -p 80:80 app
# ============================================

# Stage 1: 构建前端
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY repo/frontend/package*.json ./
RUN npm config set registry https://registry.npmmirror.com && npm install
COPY repo/frontend/ ./
RUN npm run build

# Stage 2: 最终镜像（后端 + Nginx）
FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache nginx supervisor git

COPY repo/backend/package*.json /app/backend/
WORKDIR /app/backend
RUN npm config set registry https://registry.npmmirror.com && npm install
COPY repo/ /app/
RUN npm run build

WORKDIR /app
COPY --from=frontend-builder /app/frontend/dist /usr/share/nginx/html
COPY repo/frontend/nginx.conf /etc/nginx/http.d/default.conf
COPY .git /app/.git

RUN printf '[supervisord]\nnodaemon=true\n\n[program:nginx]\ncommand=nginx -g "daemon off;"\nautorestart=true\n\n[program:backend]\ncommand=node dist/server.js\ndirectory=/app/backend\nautorestart=true\n' > /etc/supervisord.conf

EXPOSE 80
CMD ["supervisord", "-c", "/etc/supervisord.conf"]
