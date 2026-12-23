FROM node:24-alpine

RUN corepack enable

WORKDIR /app

COPY app/package.json app/pnpm-lock.yaml app/.npmrc ./

# NOT_VERCEL builds the Node server (build/handler.js) that index.js serves
ENV NOT_VERCEL=1

CMD pnpm install --frozen-lockfile; pnpm build; pnpm start:prod
