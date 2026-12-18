# EthioLingo Backend API

Node.js/Express REST API for EthioLingo language learning platform. Works with Firebase Auth and Firestore.

## Architecture

- **Framework**: Express.js with TypeScript
- **Authentication**: Firebase Auth (token verification)
- **Database**: Firestore (via Firebase Admin SDK)
- **Validation**: Zod schemas
- **Security**: Helmet, CORS, Rate limiting

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Firebase Service Account

Download your service account key:
1. Go to: https://console.firebase.google.com/project/ethiolingo-5927b/settings/serviceaccounts/adminsdk
2. Click "Generate new private key"
3. Save as `backend/serviceAccountKey.json`

**Important**: This file is git-ignored. Never commit it.

### 3. Environment Variables

```bash
cp .env.example .env
```

For development, the API will use `serviceAccountKey.json`. For production deployment, set these environment variables:

```
FIREBASE_PROJECT_ID=ethiolingo-5927b
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@ethiolingo-5927b.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```

### 4. Run Development Server

```bash
npm run dev
```

API runs on http://localhost:3000

## API Endpoints

### Health Check
```
GET /health
```

### Authentication
All protected routes require `Authorization: Bearer <firebase-id-token>` header.

### Lessons
```
POST /api/lessons/complete
Body: { lessonId, score, timeSpent, answers }
Calculates XP, updates streak, unlocks next lesson
```

```
GET /api/lessons/:lessonId/progress
Returns user's progress for a specific lesson
```

### Content Management
```
POST /api/content/submit
Body: { contentType, contentId }
Submit content for review (Content Managers)
```

```
POST /api/content/approve
Body: { contentType, contentId }
Approve content (Admins only)
```

```
POST /api/content/reject
Body: { contentType, contentId, rejectionReason }
Reject content (Admins only)
```

```
GET /api/content/pending?contentType=lesson
Get pending content for review
```

### Admin
```
POST /api/admin/assign-role
Body: { userId, role }
Assign role (learner, content_manager, admin)
```

```
POST /api/admin/revoke-role
Body: { userId }
Revoke role from user
```

```
POST /api/admin/suspend
Body: { userId, reason }
Suspend user account
```

```
POST /api/admin/reactivate
Body: { userId }
Reactivate suspended account
```

## Roles & Permissions

- **learner** (default): Complete lessons, track progress
- **content_manager**: Create and submit content for review
- **admin**: Approve/reject content, manage users, assign roles

## Deployment

### Free Options:

**Render.com** (Recommended)
1. Connect GitHub repo
2. Select `backend` directory
3. Build: `npm install && npm run build`
4. Start: `npm start`
5. Add environment variables in dashboard

**Railway.app**
1. New Project → Deploy from GitHub
2. Set root directory to `backend`
3. Add environment variables

**Fly.io**
```bash
fly launch
fly secrets set FIREBASE_PROJECT_ID=ethiolingo-5927b
fly secrets set FIREBASE_CLIENT_EMAIL=...
fly secrets set FIREBASE_PRIVATE_KEY="..."
fly deploy
```

## Project Structure

```
backend/
├── src/
│   ├── config/          # Environment, Firebase init
│   ├── controllers/     # Route handlers
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, error handling
│   ├── utils/           # Helper classes
│   └── index.ts         # Express app
├── dist/                # Compiled JavaScript
├── package.json
├── tsconfig.json
└── .env
```

## Security

- Firebase ID tokens verified on every request
- Role-based access control (RBAC)
- Account suspension check
- Rate limiting (100 req/15min)
- Helmet security headers
- CORS configured

## Development

```bash
npm run dev      # Watch mode with tsx
npm run build    # Compile TypeScript
npm start        # Run production build
npm run lint     # ESLint check
```
