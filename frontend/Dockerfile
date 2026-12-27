FROM node:24-alpine AS build
WORKDIR /app
COPY .nvmrc package.json package-lock.json ./
RUN node --version | grep "^v$(tr -d '[:space:]' < .nvmrc)[.]"
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_ANALYTICS_TOKEN
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
ENTRYPOINT ["node", "server.js"]
