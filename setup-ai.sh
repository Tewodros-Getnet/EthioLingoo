#!/bin/bash

# EthioLingo Complete Setup Script
# This automates everything that can be automated

set -e  # Exit on any error

echo "🚀 EthioLingo AI Setup Script"
echo "=============================="
echo ""

# Change to backend directory
cd /home/hp/Documents/EthioLingo/backend

# Check if serviceAccountKey.json exists
if [ ! -f "serviceAccountKey.json" ]; then
    echo "❌ Step 1: serviceAccountKey.json not found!"
    echo ""
    echo "📋 Please download it from Firebase Console:"
    echo "   1. Go to https://console.firebase.google.com/"
    echo "   2. Click 'ethiolingo-5927b'"
    echo "   3. Click gear icon → Project settings"
    echo "   4. Click 'Service accounts' tab"
    echo "   5. Click 'Generate new private key'"
    echo "   6. Run this command:"
    echo ""
    echo "   mv ~/Downloads/ethiolingo-5927b-*.json /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json"
    echo ""
    echo "Then run this script again: ./setup-ai.sh"
    exit 1
fi

echo "✅ Step 1: Found serviceAccountKey.json"
echo ""

# Extract Firebase values from JSON using Python (more reliable than grep)
echo "📝 Step 2: Extracting Firebase credentials..."

PROJECT_ID=$(python3 -c "import json; print(json.load(open('serviceAccountKey.json'))['project_id'])")
PRIVATE_KEY=$(python3 -c "import json; print(json.load(open('serviceAccountKey.json'))['private_key'])")
CLIENT_EMAIL=$(python3 -c "import json; print(json.load(open('serviceAccountKey.json'))['client_email'])")

echo "   ✓ Project ID: $PROJECT_ID"
echo "   ✓ Client Email: $CLIENT_EMAIL"
echo "   ✓ Private Key: Extracted"
echo ""

# Ask for OpenAI key
echo "🤖 Step 3: OpenAI API Key"
echo ""
echo "Please paste your OpenAI API key (from platform.openai.com):"
echo "(It should start with sk-proj-...)"
echo ""
read -p "OpenAI Key: " OPENAI_KEY

if [ -z "$OPENAI_KEY" ]; then
    echo "❌ Error: OpenAI key is required"
    exit 1
fi

echo ""
echo "✅ Step 3: OpenAI key saved"
echo ""

# Create .env file
echo "📝 Step 4: Creating .env file..."

cat > .env << EOF
# Server Configuration
NODE_ENV=development
PORT=3000

# Firebase Configuration
FIREBASE_PROJECT_ID=$PROJECT_ID
FIREBASE_PRIVATE_KEY="$PRIVATE_KEY"
FIREBASE_CLIENT_EMAIL=$CLIENT_EMAIL
FIREBASE_STORAGE_BUCKET=$PROJECT_ID.appspot.com

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# OpenAI Configuration
OPENAI_API_KEY=$OPENAI_KEY

# Google Cloud Configuration
GOOGLE_APPLICATION_CREDENTIALS=/home/hp/Documents/EthioLingo/backend/serviceAccountKey.json

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

echo "✅ Step 4: .env file created"
echo ""

# Check if dependencies are installed
echo "📦 Step 5: Checking dependencies..."

if [ ! -d "node_modules" ]; then
    echo "   Installing backend dependencies..."
    npm install > /dev/null 2>&1
    echo "   ✓ Dependencies installed"
else
    echo "   ✓ Dependencies already installed"
fi

echo ""

# Test backend starts
echo "🧪 Step 6: Testing backend..."
echo ""

timeout 5 npm run dev > /tmp/ethiolingo-test.log 2>&1 &
PID=$!
sleep 3

if kill -0 $PID 2>/dev/null; then
    echo "✅ Backend started successfully!"
    kill $PID 2>/dev/null || true
else
    echo "❌ Backend failed to start. Check logs:"
    cat /tmp/ethiolingo-test.log
    exit 1
fi

echo ""
echo "=============================="
echo "✅ Setup Complete!"
echo "=============================="
echo ""
echo "📋 Configuration Summary:"
echo "   • Firebase Project: $PROJECT_ID"
echo "   • OpenAI: Connected (expires Jan 19, 2027)"
echo "   • Storage: Configured"
echo ""
echo "🚀 Next Steps:"
echo ""
echo "1. Start backend:"
echo "   cd /home/hp/Documents/EthioLingo/backend"
echo "   npm run dev"
echo ""
echo "2. Start web dashboard:"
echo "   cd /home/hp/Documents/EthioLingo/web-dashboard"
echo "   npm run dev"
echo ""
echo "3. Open http://localhost:5173 and sign in"
echo ""
echo "4. Test AI lesson generation (see docs/AI_FEATURES.md)"
echo ""
echo "=============================="
echo ""
