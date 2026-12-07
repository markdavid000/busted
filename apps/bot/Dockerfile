FROM node:24-slim AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm fetch --store-dir /pnpm/store
COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY packages/game packages/game
COPY apps/bot apps/bot
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir /pnpm/store --filter @busted/bot...
RUN pnpm --filter @busted/contracts compile
RUN pnpm --filter @busted/bot build
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm --filter @busted/bot deploy --prod --legacy --ignore-scripts --store-dir /pnpm/store /service

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /service
COPY --from=build /service/package.json ./package.json
COPY --from=build /service/node_modules ./node_modules
COPY --from=build /repo/apps/bot/dist ./dist
USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]
