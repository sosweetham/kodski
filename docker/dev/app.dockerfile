FROM node:24-alpine

RUN corepack enable

WORKDIR /app

COPY app/package.json app/pnpm-lock.yaml app/.npmrc ./

CMD pnpm install --frozen-lockfile; pnpm dev
