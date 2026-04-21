# Use correct Node version
FROM node:22.12.0-alpine

WORKDIR /app

# Install deps
COPY package*.json ./
RUN npm install

# Copy app
COPY . .

# Build app
RUN npm run build

# Serve (adjust if needed)
EXPOSE 3000
CMD ["npm", "run", "preview"]