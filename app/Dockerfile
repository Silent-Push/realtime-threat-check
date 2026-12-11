FROM node:24-slim

WORKDIR /src
COPY package*.json ./
RUN npm ci

COPY . .
# VITE_* values are baked into the static build (public values only)
ARG VITE_SILENTPUSH_BASE_URL
ARG VITE_REACT_APP_ENV=production
ENV VITE_SILENTPUSH_BASE_URL=$VITE_SILENTPUSH_BASE_URL \
    VITE_REACT_APP_ENV=$VITE_REACT_APP_ENV
RUN chmod a+x ./entrypoint.sh \
    && npm run build \
    && npm prune --omit=dev \
    && npm cache clean --force \
    && chown -R node:node /src

ENV NODE_ENV=production
EXPOSE 3003
ENTRYPOINT ["./entrypoint.sh"]
