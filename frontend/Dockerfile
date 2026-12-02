FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY vite.config.js index.html ./

CMD ["npm", "run", "dev", "--", "--host"]
