FROM node:18-alpine
WORKDIR /usr/src/app

RUN apk add --no-cache curl

COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 8080
CMD [ "npm", "start" ]
