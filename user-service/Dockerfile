FROM node:18-alpine

WORKDIR /usr/src/app

RUN apk add --no-cache curl

COPY package*.json ./
RUN npm install

COPY . .

# Create directory for logs
RUN mkdir -p /var/log/app && chown -R node:node /var/log/app

EXPOSE 3000

CMD [ "npm", "start" ]
