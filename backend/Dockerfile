# 使用 Node.js 18 作为基础镜像
FROM node:18-alpine AS builder

# 安装 OpenSSL (Prisma 需要)
RUN apk add --no-cache openssl

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 生成 Prisma Client
RUN npm run prisma:generate

# 构建应用
RUN npm run build

# 生产阶段
FROM node:18-alpine

# 安装 OpenSSL (Prisma 需要)
RUN apk add --no-cache openssl

WORKDIR /app

# 复制 package.json
COPY package*.json ./

# 只安装生产依赖
RUN npm ci --only=production

# 复制 Prisma schema
COPY prisma ./prisma

# 生成 Prisma Client
RUN npx prisma generate

# 从构建阶段复制编译后的代码
COPY --from=builder /app/dist ./dist

# 暴露端口
EXPOSE 5000

# 启动应用
CMD ["npm", "start"]
