# Use the official Node.js 22 Alpine image
FROM node:22-alpine

# Set the working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the application
COPY . .

# Expose the React development server port
EXPOSE 3000

# Allow React dev server to be accessed from outside the container
ENV HOST=0.0.0.0

# Start the development server
CMD ["npm", "start"]