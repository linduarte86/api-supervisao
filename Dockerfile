# Etapa 1: Build
FROM node:20.14.0 AS builder

WORKDIR /api-supervisao

COPY package.json yarn.lock ./
COPY tsconfig.json ./
COPY src ./src

RUN yarn install
RUN yarn build

# Etapa 2: Runtime
FROM node:20.14.0-slim
WORKDIR /api-supervisao

COPY --from=builder /api-supervisao/dist ./dist
COPY --from=builder /api-supervisao/package.json ./
COPY --from=builder /api-supervisao/yarn.lock ./

RUN yarn install --production

CMD ["node", "dist/server.js"]
