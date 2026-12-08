FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY src ./src
EXPOSE 10000
CMD ["sh", "-c", "node src/db/init.js && node src/index.js"]
