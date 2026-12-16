# Stage 1: build the React front end
FROM node:24-alpine AS build
WORKDIR /app/front-end
COPY front-end/package.json ./
RUN npm install
COPY front-end/ ./
RUN npm run build

# Stage 2: run Express, which also serves front-end/dist
FROM node:24-alpine
WORKDIR /app/back-end
COPY back-end/package.json ./
RUN npm install --omit=dev
COPY back-end/ ./
COPY --from=build /app/front-end/dist /app/front-end/dist
# app.js reads the country shapes from the front-end folder
COPY front-end/src/map-editor/countries-110m.json /app/front-end/src/map-editor/
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 CMD ["node", "healthcheck.js"]
CMD ["node", "server.js"]
