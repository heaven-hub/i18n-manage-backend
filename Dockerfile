FROM node:18.0.0-alpine

ENV EXEC_ENV dev
COPY . /usr

RUN apk update && \
    apk upgrade && \
    npm install pm2@4.5.5 -g
# RUN npm config set unsafe-perm true
WORKDIR /usr
EXPOSE 3000
CMD pm2-docker /usr/pm2/process.json --env $EXEC_ENV
