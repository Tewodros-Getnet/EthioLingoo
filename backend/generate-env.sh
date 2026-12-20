#!/bin/bash

# EthioLingo .env Generator
# This script creates .env file from serviceAccountKey.json

echo "🔧 EthioLingo .env Generator"
echo "=============================="

# Check if serviceAccountKey.json exists
if [ ! -f "serviceAccountKey.json" ]; then
    echo "❌ Error: serviceAccountKey.json not found!"
    echo ""
    echo "Please download it from Firebase Console:"
    echo "1. Go to https://console.firebase.google.com/"
    echo "2. Click your project: ethiolingo-5927b"
    echo "3. Click gear icon → Project settings"
    echo "4. Click 'Service accounts' tab"
    echo "5. Click 'Generate new private key'"
    echo "6. Save as: serviceAccountKey.json in this folder"
    echo ""
    exit 1
fi

echo "✅ Found serviceAccountKey.json"

# Extract values from JSON
PROJECT_ID=$(grep -o '"project_id": *"[^"]*"' serviceAccountKey.json | sed 's/"project_id": *"\(.*\)"/\1/')
PRIVATE_KEY=$(grep -o '"private_key": *"[^"]*"' serviceAccountKey.json | sed 's/"private_key": *"\(.*\)"/\1/')
CLIENT_EMAIL=$(grep -o '"client_email": *"[^"]*"' serviceAccountKey.json | sed 's/"client_email": *"\(.*\)"/\1/')

echo "📝 Extracted Firebase credentials"
echo "   Project ID: $PROJECT_ID"
echo "   Client Email: $CLIENT_EMAIL"
echo ""

# Ask for OpenAI key
echo "🤖 Please enter your OpenAI API key (from platform.openai.com):"
read -p "OpenAI Key (sk-proj-...): " OPENAI_KEY

if [ -z "$OPENAI_KEY" ]; then
    echo "⚠️  Warning: No OpenAI key provided. AI features won't work."
    OPENAI_KEY="sk-your-openai-api-key-here"
fi

# Create .env file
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

echo ""
echo "✅ .env file created successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Verify: cat .env"
echo "2. Start backend: npm run dev"
echo "3. Test: curl http://localhost:3000/health"
echo ""
