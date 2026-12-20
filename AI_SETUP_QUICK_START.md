# AI Features Quick Start Guide

## 🚀 Get Your AI Features Running in 10 Minutes

This guide will help you set up all 3 AI features (Content Generation, Text-to-Speech, Translation Checker) for EthioLingo.

---

## Prerequisites

- ✅ EthioLingo backend running
- ✅ Firebase project configured
- ✅ Credit/debit card for API signups (required for OpenAI and Google Cloud)

---

## Step 1: Get OpenAI API Key (5 minutes)

**What it's for:** AI Content Generation + AI Translation Checker

1. Go to https://platform.openai.com/
2. Sign up or sign in
3. Click your profile (top right) → "API keys"
4. Click "Create new secret key"
5. Name it "EthioLingo"
6. Copy the key (starts with `sk-proj-...`)

**Add to backend/.env:**
```bash
OPENAI_API_KEY=sk-proj-your-key-here
```

**Cost:** ~$5-10/month for 100 active users

---

## Step 2: Enable Google Cloud Text-to-Speech (3 minutes)

**What it's for:** AI Text-to-Speech (Amharic audio pronunciation)

### Option A: Use Existing Firebase Service Account (Easiest)

1. Go to https://console.cloud.google.com/
2. Select your Firebase project (`ethiolingo-5927b`)
3. Go to "APIs & Services" → "Library"
4. Search "Cloud Text-to-Speech API"
5. Click "Enable"

**Add to backend/.env:**
```bash
GOOGLE_APPLICATION_CREDENTIALS=/home/hp/Documents/EthioLingo/backend/serviceAccountKey.json
```

**Cost:** FREE for first 1M characters/month (~20,000 exercises)

### Option B: Create New Service Account

Only if you want separate credentials:

1. Go to Google Cloud Console → IAM & Admin → Service Accounts
2. Create service account
3. Grant "Cloud Text-to-Speech User" role
4. Download JSON key
5. Save to `/backend/google-tts-key.json`
6. Update `.env` with new path

---

## Step 3: Configure Firebase Storage (2 minutes)

**What it's for:** Storing generated audio files

1. Go to Firebase Console → Storage
2. If not enabled: Click "Get Started" → "Production mode"
3. Copy bucket name (shown at top, e.g., `ethiolingo-5927b.appspot.com`)

**Add to backend/.env:**
```bash
FIREBASE_STORAGE_BUCKET=ethiolingo-5927b.appspot.com
```

**Update storage.rules** (run from project root):

```bash
# Add this to storage.rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Audio files are public (readable by anyone)
    match /audio/{languageCode}/{audioFile} {
      allow read: if true;
      allow write: if request.auth != null && 
                   (request.auth.token.role == 'content_manager' || 
                    request.auth.token.role == 'admin');
    }
  }
}
```

**Deploy storage rules:**
```bash
firebase deploy --only storage
```

---

## Step 4: Restart Backend

```bash
cd /home/hp/Documents/EthioLingo/backend
npm run dev
```

**Expected output:**
```
🚀 EthioLingo API running on port 3000
📝 Environment: development
🔥 Firebase Project: ethiolingo-5927b
```

---

## Step 5: Test AI Features (3 minutes)

### Test 1: AI Content Generation

```bash
# Get your JWT token first by signing in
# Replace YOUR_JWT_TOKEN with actual token

curl -X POST http://localhost:3000/api/ai/generate-lesson \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "languageId": "amharic",
    "levelId": "beginner",
    "unitId": "greetings",
    "lessonNumber": 1,
    "topic": "Basic Greetings",
    "difficulty": "easy"
  }'
```

**Expected:** JSON response with generated lesson title, description, and 8-10 exercises

---

### Test 2: Text-to-Speech

```bash
curl -X POST http://localhost:3000/api/ai/generate-speech \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "text": "ሰላም",
    "languageCode": "am",
    "voiceGender": "FEMALE"
  }'
```

**Expected:** JSON response with Firebase Storage URL to MP3 file

---

### Test 3: Translation Checker

```bash
curl -X POST http://localhost:3000/api/ai/check-translation \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "userAnswer": "selam",
    "correctAnswer": "ሰላም",
    "sourceLanguage": "en",
    "targetLanguage": "am"
  }'
```

**Expected:** JSON response with `isCorrect: true/false`, score, and feedback

---

## Troubleshooting

### "Invalid API key" (OpenAI)
- Check `.env` has correct `OPENAI_API_KEY`
- Verify key is active on OpenAI Platform
- Restart backend server

### "API not enabled" (Google Cloud)
- Wait 2-3 minutes after enabling API
- Verify correct project selected in Google Cloud Console
- Check service account has "Cloud Text-to-Speech User" role

### "Storage bucket not found"
- Verify `FIREBASE_STORAGE_BUCKET` in `.env`
- Enable Storage in Firebase Console
- Check storage rules deployed

### "Authentication failed"
- Get fresh JWT token by signing in through web dashboard
- Token expires after 1 hour
- Use Postman or similar tool for easier testing

---

## Cost Monitoring

### OpenAI
1. Go to https://platform.openai.com/usage
2. Set usage limit: Settings → Billing → Usage limits
3. Recommended: $20/month limit for development

### Google Cloud
1. Go to https://console.cloud.google.com/billing
2. Set budget alert: Budgets & Alerts → Create Budget
3. Recommended: Alert at $5, $10, $20

---

## Next Steps

1. **Web Dashboard Integration:**
   - Add "Generate with AI" button to Lessons page
   - Add "Generate Audio" button to Exercises page
   - Display AI-generated content in preview

2. **Mobile App Integration:**
   - Add audio playback for exercises
   - Use AI translation checker for open-ended questions
   - Display helpful feedback to learners

3. **Production Deployment:**
   - Use environment variables in deployment platform
   - Monitor API usage and costs
   - Set up error tracking (Sentry)

---

## Full Documentation

For detailed API examples, cost estimates, best practices, and troubleshooting:

👉 **Read `/docs/AI_FEATURES.md`** (500+ lines, comprehensive guide)

---

## Support

Questions or issues?
- Check `/docs/AI_FEATURES.md` for detailed troubleshooting
- Email: tgetnet156@gmail.com
- Review API error messages in backend logs

---

**You're all set! 🎉**

Your EthioLingo project now has:
- ✅ AI-powered lesson generation
- ✅ Automatic Amharic audio pronunciation
- ✅ Intelligent answer validation

This puts your app ahead of most language learning platforms!
