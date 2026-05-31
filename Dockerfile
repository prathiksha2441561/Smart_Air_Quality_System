FROM node:18-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --production
COPY server/ ./
EXPOSE 5000
CMD ["node", "src/index.js"]
