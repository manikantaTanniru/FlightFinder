#!/bin/bash

# Flight Search App Startup Script

echo "✈️  Starting Flight Search App..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if port 3000 is already in use
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 3000 is already in use. Stopping existing processes..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo ""
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Creating from template..."
    if [ -f "env.example" ]; then
        cp env.example .env
        echo "📝 Please edit .env file with your Amadeus API credentials"
        echo "   Get free credentials at: https://developers.amadeus.com/"
        echo "   (App will work with mock data without API credentials)"
    else
        echo "⚠️  env.example file not found. Creating basic .env file..."
        echo "AMADEUS_API_KEY=your_api_key_here" > .env
        echo "AMADEUS_API_SECRET=your_api_secret_here" >> .env
        echo "PORT=3000" >> .env
        echo "NODE_ENV=development" >> .env
    fi
    echo ""
fi

# Check if server.js exists
if [ ! -f "server.js" ]; then
    echo "❌ server.js not found. Please make sure you're in the correct directory."
    exit 1
fi

# Check if flights.html exists
if [ ! -f "flights.html" ]; then
    echo "❌ flights.html not found. Please make sure the frontend file exists."
    exit 1
fi

# Start the application
echo "🚀 Starting server on http://localhost:3000"
echo "   Press Ctrl+C to stop the server"
echo ""

# Use node directly for better error handling
node server.js
