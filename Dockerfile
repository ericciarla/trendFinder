# Use node:22 as the base image
FROM node:22

# Set the working directory
WORKDIR /app

# Install Python and pip for Google Trends integration
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Copy package.json and package-lock.json
COPY package*.json ./

# Install Node.js dependencies
RUN npm install

# Copy Python requirements and install
COPY requirements.txt ./
RUN pip3 install --no-cache-dir -r requirements.txt --break-system-packages

# Copy the application code
COPY . .

# Build the application
RUN npm run build

# Set the command to run the application
CMD ["npm", "start"]
