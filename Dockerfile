FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY public ./public

# Links are stored in /data/links.json — mount this as a volume
VOLUME ["/data"]

ENV PORT=80
ENV LINKS_FILE=/data/links.json

EXPOSE 80

CMD ["node", "server.js"]