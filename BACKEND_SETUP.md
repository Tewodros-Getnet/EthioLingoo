# EthioLingo Backend Setup Guide

## What Changed?

We **removed** Firebase Cloud Functions (requires Blaze plan + credit card) and **replaced** it with a custom Node.js/Express API that works on free hosting.

**What We Still Use from Firebase:**
- ✅ Firebase Authentication (Email/Password)
- ✅ Firestore Database
- ✅ Firebase Admin SDK (to verify tokens and write to Firestore)

**What We Created:**
- 🆕 Custom Node.js/Express REST API (`/backend`)
- 🆕 All business logic moved to backend
- 🆕 Free deployment options (Render, Railway, Fly.io)

---

## Quick Start (Local Development)

### Step 1: Install Dependencies

```bash
cd /home/hp/Documents/EthioLingo/backend
npm install
```

This installs:
- `express` - Web framework
- `firebase-admin` - Firebase SDK for server
- `cors`, `helmet` - Security
- `zod` - Validation
- `typescript`, `tsx` - TypeScript tooling

### Step 2: Get Firebase Service Account Key

1. Open: https://console.firebase.google.com/project/ethiolingo-5927b/settings/serviceaccounts/adminsdk
2. Click **"Generate new private key"**
3. Save the downloaded JSON file as:
   ```
   /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json
   ```

**Important:** This file contains secrets. It's already git-ignored, never commit it.

### Step 3: Create Environment File

```bash
cd /home/hp/Documents/EthioLingo/backend
cp .env.example .env
```

The `.env` file is already configured for local development. You only need to change it for production deployment.

### Step 4: Run the API

```bash
npm run dev
```

The API will start on **http://localhost:3000**

Test it:
```bash
curl http://localhost:3000/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "...",
  "environment": "development"
}
```

---

## API Endpoints

### Health Check
```bash
GET http://localhost:3000/health
```

### Lessons
```bash
# Complete a lesson
POST http://localhost:3000/api/lessons/complete
Headers: Authorization: Bearer <firebase-id-token>
Body: {
  "lessonId": "lesson123",
  "score": 85,
  "timeSpent": 120,
  "answers": [
    { "questionId": "q1", "correct": true },
    { "questionId": "q2", "correct": false }
  ]
}

# Get lesson progress
GET http://localhost:3000/api/lessons/:lessonId/progress
Headers: Authorization: Bearer <firebase-id-token>
```

### Content Management
```bash
# Submit content for review (Content Managers)
POST http://localhost:3000/api/content/submit
Headers: Authorization: Bearer <firebase-id-token>
Body: { "contentType": "lesson", "contentId": "lesson123" }

# Approve content (Admins only)
POST http://localhost:3000/api/content/approve
Headers: Authorization: Bearer <firebase-id-token>
Body: { "contentType": "lesson", "contentId": "lesson123" }

# Reject content (Admins only)
POST http://localhost:3000/api/content/reject
Headers: Authorization: Bearer <firebase-id-token>
Body: {
  "contentType": "lesson",
  "contentId": "lesson123",
  "rejectionReason": "Incorrect translations"
}

# Get pending content
GET http://localhost:3000/api/content/pending?contentType=lesson
Headers: Authorization: Bearer <firebase-id-token>
```

### Admin
```bash
# Assign role
POST http://localhost:3000/api/admin/assign-role
Headers: Authorization: Bearer <firebase-id-token>
Body: { "userId": "abc123", "role": "content_manager" }

# Revoke role
POST http://localhost:3000/api/admin/revoke-role
Headers: Authorization: Bearer <firebase-id-token>
Body: { "userId": "abc123" }

# Suspend account
POST http://localhost:3000/api/admin/suspend
Headers: Authorization: Bearer <firebase-id-token>
Body: { "userId": "abc123", "reason": "Policy violation" }

# Reactivate account
POST http://localhost:3000/api/admin/reactivate
Headers: Authorization: Bearer <firebase-id-token>
Body: { "userId": "abc123" }
```

---

## Deployment (Free Options)

### Option 1: Render.com (Recommended)

1. Push your code to GitHub (already done)
2. Go to: https://dashboard.render.com/
3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repo: `Tewodros-Getnet/EthioLingo`
5. Configure:
   - **Name:** `ethiolingo-api`
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Plan:** Free
6. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `FIREBASE_PROJECT_ID` = `ethiolingo-5927b`
   - `FIREBASE_CLIENT_EMAIL` = (copy from serviceAccountKey.json)
   - `FIREBASE_PRIVATE_KEY` = (copy from serviceAccountKey.json, include quotes)
   - `ALLOWED_ORIGINS` = `https://your-flutter-app.com,https://your-web-dashboard.com`
7. Click **"Create Web Service"**

Your API will be live at: `https://ethiolingo-api.onrender.com`

### Option 2: Railway.app

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd /home/hp/Documents/EthioLingo/backend
railway init

# Set environment variables
railway variables set NODE_ENV=production
railway variables set FIREBASE_PROJECT_ID=ethiolingo-5927b
railway variables set FIREBASE_CLIENT_EMAIL="..."
railway variables set FIREBASE_PRIVATE_KEY="..."

# Deploy
railway up
```

### Option 3: Fly.io

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch (from backend directory)
cd /home/hp/Documents/EthioLingo/backend
fly launch --name ethiolingo-api

# Set secrets
fly secrets set FIREBASE_PROJECT_ID=ethiolingo-5927b
fly secrets set FIREBASE_CLIENT_EMAIL="..."
fly secrets set FIREBASE_PRIVATE_KEY="..."

# Deploy
fly deploy
```

---

## How Mobile App Will Connect

In your Flutter app, instead of calling Cloud Functions, you'll call your API:

```dart
// Before (Cloud Functions - doesn't work without Blaze plan)
// final callable = FirebaseFunctions.instance.httpsCallable('completeLesson');
// await callable.call({...});

// After (Custom API - works on free tier)
final response = await dio.post(
  'https://ethiolingo-api.onrender.com/api/lessons/complete',
  data: {
    'lessonId': lessonId,
    'score': score,
    'timeSpent': timeSpent,
    'answers': answers,
  },
  options: Options(
    headers: {
      'Authorization': 'Bearer ${await FirebaseAuth.instance.currentUser!.getIdToken()}',
    },
  ),
);
```

---

## Testing with Postman/Thunder Client

1. **Get Firebase ID Token:**
   - Sign in with Firebase Auth in your mobile app
   - Or use Firebase REST API:
     ```bash
     curl -X POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=YOUR_API_KEY \
       -H 'Content-Type: application/json' \
       -d '{"email":"test@example.com","password":"password123","returnSecureToken":true}'
     ```
   - Copy the `idToken` from response

2. **Test API Endpoint:**
   ```bash
   curl -X POST http://localhost:3000/api/lessons/complete \
     -H 'Authorization: Bearer YOUR_ID_TOKEN' \
     -H 'Content-Type: application/json' \
     -d '{
       "lessonId": "lesson123",
       "score": 85,
       "timeSpent": 120,
       "answers": []
     }'
   ```

---

## Architecture Overview

```
Mobile App (Flutter)
    ↓
    ↓ HTTP Request + Firebase ID Token
    ↓
Backend API (Express)
    ↓
    ├─→ Verify Token (Firebase Admin)
    ├─→ Check Permissions (Firestore: adminRoles)
    ├─→ Apply Business Logic (XP, Streak, etc.)
    └─→ Write to Firestore
```

**Benefits:**
- ✅ Full control over business logic
- ✅ No credit card required
- ✅ Free tier deployment
- ✅ Firebase still handles auth
- ✅ Firestore still stores data
- ✅ More impressive for university project (full-stack)

---

## Security

- All endpoints verify Firebase ID tokens
- Role-based access control via Firestore `adminRoles` collection
- Account suspension check on every request
- Rate limiting: 100 requests per 15 minutes
- Helmet security headers
- CORS configured

---

## Next Steps

1. ✅ Install dependencies: `cd backend && npm install`
2. ✅ Download `serviceAccountKey.json` from Firebase Console
3. ✅ Run locally: `npm run dev`
4. ✅ Test health endpoint: `curl http://localhost:3000/health`
5. ⬜ Deploy to Render/Railway/Fly.io
6. ⬜ Update Flutter app to call API endpoints
7. ⬜ Build React web dashboard to call API endpoints

---

## Troubleshooting

**Error: "Firebase initialization failed"**
- Make sure `serviceAccountKey.json` exists in `/backend/` folder
- Or set environment variables (`FIREBASE_PRIVATE_KEY`, etc.)

**Error: "Port 3000 already in use"**
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or change port
PORT=3001 npm run dev
```

**Error: "Authentication failed"**
- Make sure you're sending `Authorization: Bearer <token>` header
- Get a fresh ID token from Firebase Auth (tokens expire after 1 hour)

---

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── environment.ts     # Environment variables
│   │   └── firebase.ts        # Firebase Admin initialization
│   ├── controllers/           # Route handlers
│   │   ├── admin.controller.ts
│   │   ├── content.controller.ts
│   │   └── lesson.controller.ts
│   ├── services/              # Business logic
│   │   ├── admin.service.ts
│   │   ├── content.service.ts
│   │   └── lesson.service.ts
│   ├── middleware/            # Auth, error handling
│   │   ├── auth.middleware.ts
│   │   ├── authorization.middleware.ts
│   │   ├── errorHandler.ts
│   │   ├── notFoundHandler.ts
│   │   └── rateLimiter.ts
│   ├── routes/                # API routes
│   │   ├── admin.routes.ts
│   │   ├── auth.routes.ts
│   │   ├── content.routes.ts
│   │   ├── lesson.routes.ts
│   │   └── user.routes.ts
│   ├── utils/
│   │   └── AppError.ts        # Custom error class
│   └── index.ts               # Express app entry point
├── dist/                      # Compiled JavaScript (after build)
├── .env.example              # Example environment variables
├── package.json
├── tsconfig.json
└── README.md
```
