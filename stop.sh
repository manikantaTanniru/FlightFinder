#!/bin/bash

# Flight Search App Stop Script

echo "🛑 Stopping Flight Search App..."

# Find and kill processes on port 3000
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "📡 Found server running on port 3000. Stopping..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    echo "✅ Server stopped successfully"
else
    echo "ℹ️  No server found running on port 3000"
fi

# Also kill any node processes running server.js
pkill -f "node server.js" 2>/dev/null && echo "✅ Node processes stopped" || echo "ℹ️  No node processes found"

echo "🏁 Flight Search App stopped"
