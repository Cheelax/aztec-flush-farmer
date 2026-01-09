FROM node:18-alpine

WORKDIR /app

COPY package.json ./
COPY tsconfig.json ./

RUN npm install

COPY src ./src

# Compile TypeScript
RUN npm run build

CMD ["npm", "run", "serve"]
