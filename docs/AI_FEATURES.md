# EthioLingo AI Features Documentation

## Overview

EthioLingo integrates 3 AI-powered features to enhance the learning experience:

1. **AI Content Generation** - Auto-generate lessons using GPT-4
2. **AI Text-to-Speech** - Generate Amharic audio pronunciation using Google Cloud TTS
3. **AI Translation Checker** - Flexible answer validation using GPT-4

---

## 1. AI Content Generation

### Purpose
Automatically generate complete lessons with exercises for content managers, reducing manual content creation time.

### Technology
- **Provider:** OpenAI GPT-4o-mini
- **Cost:** ~$0.01-0.05 per lesson generation

### Features
- Generates lesson title, description, and 8-10 exercises
- Supports multiple exercise types: multiple choice, fill blank, translate, match
- Culturally relevant and level-appropriate content
- Proper Ethiopic script for Amharic, Latin script for Afaan Oromo

### API Endpoint

**POST** `/api/ai/generate-lesson`

**Access:** `content_manager`, `admin`

**Request Body:**
```json
{
  "languageId": "lang_amharic_123",
  "levelId": "level_beginner_123",
  "unitId": "unit_greetings_123",
  "lessonNumber": 1,
  "topic": "Basic Greetings",
  "difficulty": "easy"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "Common Greetings",
    "description": "Learn how to greet people in Amharic",
    "exercises": [
      {
        "type": "multiple_choice",
        "question": "How do you say 'Hello' in Amharic?",
        "correctAnswer": "ሰላም",
        "options": ["ሰላም", "እንዴት ነህ", "ደህና ሁን", "አመሰግናለሁ"],
        "explanation": "ሰላም (selam) is the most common greeting"
      },
      {
        "type": "translate",
        "question": "Good morning",
        "correctAnswer": "እንደምን አደርክ",
        "explanation": "Morning greeting in Amharic"
      }
    ]
  },
  "message": "Lesson generated successfully"
}
```

### Usage in Web Dashboard

Content managers can use the "Generate with AI" button on the Lessons page:

1. Navigate to Lessons page
2. Click "Create New Lesson"
3. Click "Generate with AI" button
4. Fill in language, level, unit, and topic
5. AI generates complete lesson
6. Review and edit if needed
7. Submit for approval

---

## 2. AI Text-to-Speech

### Purpose
Generate audio pronunciation for Amharic words and sentences to help learners with pronunciation.

### Technology
- **Provider:** Google Cloud Text-to-Speech
- **Cost:** Free tier: 1M characters/month, then $4/1M characters
- **Storage:** Firebase Storage

### Features
- Supports Amharic (`am-ET`) with native voice
- Fallback to English for Afaan Oromo (Google doesn't support Oromo yet)
- Adjustable speaking rate and voice gender
- Automatic storage in Firebase Storage with public URLs

### API Endpoints

#### Single Audio Generation

**POST** `/api/ai/generate-speech`

**Access:** `content_manager`, `admin`

**Request Body:**
```json
{
  "text": "ሰላም፣ እንዴት ነህ?",
  "languageCode": "am",
  "voiceGender": "FEMALE",
  "speakingRate": 1.0
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "audioUrl": "https://storage.googleapis.com/ethiolingo.appspot.com/audio/am/uuid.mp3",
    "format": "mp3"
  },
  "message": "Speech audio generated successfully"
}
```

#### Batch Audio Generation

**POST** `/api/ai/generate-speech-batch`

**Access:** `content_manager`, `admin`

**Request Body:**
```json
{
  "texts": [
    {
      "id": "exercise_1",
      "text": "ሰላም",
      "languageCode": "am"
    },
    {
      "id": "exercise_2",
      "text": "እንዴት ነህ",
      "languageCode": "am"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "exercise_1": {
      "audioUrl": "https://storage.googleapis.com/.../audio1.mp3",
      "format": "mp3"
    },
    "exercise_2": {
      "audioUrl": "https://storage.googleapis.com/.../audio2.mp3",
      "format": "mp3"
    }
  },
  "message": "Generated speech for 2/2 texts"
}
```

### Usage Flow

1. Content manager creates exercise with Amharic text
2. Click "Generate Audio" button
3. Backend generates MP3 using Google Cloud TTS
4. Audio stored in Firebase Storage at `/audio/{languageCode}/{uuid}.mp3`
5. Public URL returned and saved in exercise's `audioUrl` field
6. Mobile app plays audio when learner taps speaker icon

---

## 3. AI Translation Checker

### Purpose
Provide flexible, semantic answer validation instead of exact string matching. Accept typos, synonyms, and alternative valid translations.

### Technology
- **Provider:** OpenAI GPT-4o-mini
- **Cost:** ~$0.001-0.005 per answer check

### Features
- Lenient with spelling errors and typos
- Accepts culturally appropriate alternatives
- Considers word order variations
- Scores answers 0-100 (≥75 = correct)
- Provides helpful feedback and suggestions

### API Endpoint

**POST** `/api/ai/check-translation`

**Access:** Authenticated learners

**Request Body:**
```json
{
  "userAnswer": "selam, indet neh?",
  "correctAnswer": "ሰላም፣ እንዴት ነህ?",
  "sourceLanguage": "en",
  "targetLanguage": "am",
  "questionContext": "Greeting someone informally"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isCorrect": true,
    "score": 90,
    "feedback": "Great! Minor spelling variation but meaning is correct.",
    "suggestions": null
  }
}
```

**Failed Answer Example:**
```json
{
  "success": true,
  "data": {
    "isCorrect": false,
    "score": 40,
    "feedback": "The meaning is not quite right. You used a formal greeting instead of informal.",
    "suggestions": ["ሰላም፣ እንዴት ነህ?", "ሰላም፣ እንዴት ነሽ?"]
  }
}
```

### Integration in Lesson Flow

**Mobile App Usage:**

1. Learner answers translate/fill_blank exercise
2. App calls `POST /api/lessons/check-answer` with user's answer
3. Backend uses AI translation checker for semantic validation
4. App shows immediate feedback (correct/incorrect + explanation)
5. Learner continues to next question
6. Final score calculated and lesson completed

**Fallback Behavior:**

If AI check fails (API error, timeout), falls back to exact string matching to ensure learners can still complete lessons.

---

## Setup Instructions

### 1. OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create account or sign in
3. Navigate to API Keys section
4. Create new secret key
5. Copy key and add to `.env`:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```

**Cost Estimate:**
- GPT-4o-mini: $0.15 per 1M input tokens, $0.60 per 1M output tokens
- Average lesson generation: ~2000 tokens = $0.001-0.002
- Average translation check: ~200 tokens = $0.0001-0.0002
- **Total for 1000 active users:** ~$5-10/month

### 2. Google Cloud Text-to-Speech

#### Option A: Use Same Firebase Service Account (Recommended)

Your existing `serviceAccountKey.json` already has access to Google Cloud APIs.

1. Enable Text-to-Speech API:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Select your Firebase project
   - Navigate to "APIs & Services" > "Library"
   - Search "Cloud Text-to-Speech API"
   - Click "Enable"

2. Add to `.env`:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json
   ```

#### Option B: Create Separate Service Account

1. Go to Google Cloud Console
2. IAM & Admin > Service Accounts
3. Create new service account
4. Grant "Cloud Text-to-Speech User" role
5. Download JSON key
6. Add to `.env`:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/tts-key.json
   ```

**Cost Estimate:**
- Free tier: 1M characters/month (Standard voices)
- After free tier: $4 per 1M characters
- Average exercise text: 50 characters
- **1000 exercises audio = 50,000 chars = FREE**

### 3. Firebase Storage Setup

1. Go to Firebase Console > Storage
2. If not enabled, click "Get Started"
3. Choose production mode
4. Set bucket name (auto-generated: `ethiolingo-5927b.appspot.com`)
5. Update `.env`:
   ```
   FIREBASE_STORAGE_BUCKET=ethiolingo-5927b.appspot.com
   ```

**Storage Rules:**

Add to `storage.rules`:
```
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

Deploy:
```bash
firebase deploy --only storage
```

---

## Testing AI Features

### Test AI Content Generation

```bash
curl -X POST http://localhost:3000/api/ai/generate-lesson \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "languageId": "lang_amharic",
    "levelId": "level_beginner",
    "unitId": "unit_greetings",
    "lessonNumber": 1,
    "topic": "Basic Greetings",
    "difficulty": "easy"
  }'
```

### Test Text-to-Speech

```bash
curl -X POST http://localhost:3000/api/ai/generate-speech \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "text": "ሰላም፣ እንዴት ነህ?",
    "languageCode": "am",
    "voiceGender": "FEMALE"
  }'
```

### Test Translation Checker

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

---

## Best Practices

### Content Generation
- Review AI-generated content before publishing
- Use specific topics for better results
- Adjust difficulty based on target learners
- Regenerate if quality is not satisfactory

### Text-to-Speech
- Generate audio during content creation, not on-demand
- Store audio URLs in Firestore with exercises
- Use batch generation for multiple exercises
- Clean up old audio files periodically

### Translation Checker
- Use for open-ended questions only (translate, fill_blank)
- Keep using exact match for multiple choice
- Monitor AI costs by tracking API usage
- Implement caching for common translations
- Always have fallback to exact match

---

## Monitoring and Costs

### OpenAI Usage Monitoring

1. Go to [OpenAI Platform](https://platform.openai.com/usage)
2. View usage by day/month
3. Set usage limits to prevent overcharges
4. Recommended limit: $20/month for development

### Google Cloud Monitoring

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigation > "Billing" > "Reports"
3. Filter by "Cloud Text-to-Speech API"
4. Set budget alerts at $5, $10, $20

### Cost Optimization Tips

1. **Cache AI results**: Store generated lessons and audio URLs in Firestore
2. **Batch operations**: Use batch TTS for multiple exercises
3. **Rate limiting**: Limit AI calls per user (e.g., 10 generations/day)
4. **Lazy loading**: Generate audio only when content is approved
5. **Free tier first**: Use Google Cloud's free 1M chars/month before paying

---

## Troubleshooting

### OpenAI API Errors

**Error:** `Invalid API key`
- Check `.env` has correct `OPENAI_API_KEY`
- Verify key is active on OpenAI Platform
- Restart backend server after updating `.env`

**Error:** `Rate limit exceeded`
- OpenAI has rate limits (e.g., 500 requests/min for free tier)
- Implement request queuing or retry logic
- Upgrade to paid tier if needed

### Google Cloud TTS Errors

**Error:** `API not enabled`
- Enable Cloud Text-to-Speech API in Google Cloud Console
- Wait 2-3 minutes for propagation

**Error:** `Insufficient permissions`
- Verify service account has "Cloud Text-to-Speech User" role
- Check `GOOGLE_APPLICATION_CREDENTIALS` path is correct

**Error:** `Language not supported`
- Google Cloud TTS supports Amharic (`am-ET`)
- Afaan Oromo not supported - falls back to English
- Check [supported languages](https://cloud.google.com/text-to-speech/docs/voices)

### Firebase Storage Errors

**Error:** `Storage bucket not found`
- Verify `FIREBASE_STORAGE_BUCKET` in `.env`
- Enable Storage in Firebase Console
- Check storage rules allow write access

---

## Future Enhancements

### Planned Features
1. **AI Pronunciation Feedback**: Speech-to-Text + pronunciation scoring
2. **AI Conversation Practice**: Chatbot for interactive dialogues
3. **Adaptive Learning Path**: AI-powered personalized lesson recommendations
4. **Image-based Exercises**: AI-generated image descriptions in Amharic

### Cost Considerations
- Current setup: ~$5-15/month for 100 active users
- Scale: ~$50-150/month for 1000 active users
- Enterprise: Consider self-hosted models (e.g., Llama, Whisper) for cost reduction

---

## Support

For questions or issues with AI features:
- Check this documentation first
- Review API error messages
- Contact: tgetnet156@gmail.com
