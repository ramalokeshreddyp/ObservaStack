FROM node:18-alpine
WORKDIR /usr/src/app

RUN apk add --no-cache curl

COPY package*.json ./
RUN npm install
COPY . .
# Port is dynamic based on env, but we'll expose generic
EXPOSE 9000
CMD [ "npm", "start" ]
