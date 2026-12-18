# EthioLingo

Ethiopian Language Learning Platform - Duolingo-style app for Amharic and Afaan Oromo.

## Tech Stack

**Mobile:** Flutter, Riverpod, Firebase SDK, Dio  
**Backend:** Node.js, Express, TypeScript, Firebase Admin SDK  
**Database:** Cloud Firestore  
**Auth:** Firebase Authentication

## Structure

```
├── docs/              # Requirements & Design documentation
├── mobile-app/        # Flutter mobile application  
├── backend/           # Node.js REST API
├── web-dashboard/     # React admin dashboard (TODO)
├── firestore.rules    # Firestore security rules
└── firestore.indexes.json  # Database indexes
```

## Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Mobile App
```bash
cd mobile-app
flutter pub get
flutter run
```

## Features

- Authentication (Sign up, Sign in, Password reset)
- Language selection (Amharic, Afaan Oromo)
- Progressive learning path (Levels → Units → Lessons)
- Interactive quizzes with instant feedback
- XP and streak tracking
- Clean Architecture with 7 design patterns
- Role-based access control

## Developer

**Tewodros Getnet**  
tgetnet156@gmail.com  
[@Tewodros-Getnet](https://github.com/Tewodros-Getnet)
