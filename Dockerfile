FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx expo export --platform web --max-workers 2

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY server/ ./server/
COPY src/arcade/game.ts ./src/arcade/
COPY play/rules.mjs ./play/
COPY src/model.ts src/journey.ts ./src/
RUN mkdir /app/data && chown node:node /app/data
USER node
EXPOSE 8787
CMD ["node", "server/index.mjs"]
