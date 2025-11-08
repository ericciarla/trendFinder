# Use node:22 as the base image
FROM node:22

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install Node.js dependencies
RUN npm install

# Copy the application code
COPY . .

# Build the application
RUN npm run build

# Set the command to run the application
CMD ["npm", "start"]
