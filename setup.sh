#!/bin/bash

echo "Installing Team Coordination Copilot dependencies..."
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd apps/api
pip install -r requirements.txt
cd ../..

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd apps/web
npm install
cd ../..

echo ""
echo "✅ Setup complete!"
echo ""
echo "To run locally:"
echo "  Backend: cd apps/api && uvicorn main:app --reload --host 127.0.0.1 --port 8000"
echo "  Frontend: cd apps/web && npm run dev"
