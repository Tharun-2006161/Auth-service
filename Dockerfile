FROM node:18

# Install curl for healthcheck
RUN apt-get update && apt-get install -y curl

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

# Generate Prisma Client
RUN npx prisma generate

EXPOSE ${API_PORT}

CMD ["node", "src/server.js"]
