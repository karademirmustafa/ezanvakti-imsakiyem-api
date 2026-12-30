FROM node:24.24.0-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev
COPY tsconfig.json ./
COPY src ./src
RUN npm run build
RUN npm prune --omit=dev

FROM alpine:3.25 AS runtime-libs
RUN apk add --no-cache --initdb --root /runtime --no-scripts \
    --repositories-file /etc/apk/repositories --keys-dir /etc/apk/keys \
    alpine-release libstdc++ ca-certificates-bundle tzdata
RUN mkdir -p /runtime/app/logs /runtime/app/cache-state /runtime/tmp && chmod 1777 /runtime/tmp && chown 1000:1000 /runtime/app/logs /runtime/app/cache-state

FROM scratch
COPY --from=runtime-libs /runtime/ /
COPY --from=build /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json LICENSE README*.md PRIVACY*.md ./
COPY llms.txt ./
COPY skills/imsakiyem-api/SKILL.md ./skills/imsakiyem-api/
COPY samples/prayer-times.2027.json ./samples/
COPY tools/refresh-cache.cjs ./tools/
COPY src/docs ./src/docs
COPY open-data/prayer-times/README*.md ./open-data/prayer-times/
ENV NODE_ENV=production LISTEN_HOST=0.0.0.0
USER 1000:1000

CMD ["/usr/local/bin/node", "dist/server.js"]
