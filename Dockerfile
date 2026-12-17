FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev
COPY tsconfig.json ./
COPY src ./src
RUN npm run build
RUN npm prune --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
RUN npm install pm2@7.1.4 -g
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json README*.md ./
COPY src/docs ./src/docs
COPY open-data/prayer-times/README*.md ./open-data/prayer-times/
ENV LISTEN_HOST=0.0.0.0

CMD ["pm2-runtime", "dist/server.js"]
