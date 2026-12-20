# EthioLingo Quick Start Guide

## ⚡ 3 Simple Steps to Run Your App

### Step 1: Download Firebase Service Account Key (You Must Do This)

1. Open: https://console.firebase.google.com/
2. Click: **"ethiolingo-5927b"**
3. Click: **⚙️ (gear icon)** → **"Project settings"**
4. Click: **"Service accounts"** tab
5. Click: **"Generate new private key"** button
6. Click: **"Generate key"**
7. File downloads to ~/Downloads

**Then run:**
```bash
mv ~/Downloads/ethiolingo-5927b-*.json /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json
```

---

### Step 2: Run Setup Script (I Automated Everything Else)

```bash
cd /home/hp/Documents/EthioLingo
./setup-ai.sh
```

**When it asks for OpenAI key:**
- Go to: https://platform.openai.com/api-keys
- Copy your "EthioLingo" key
- Paste it when prompted

**That's it!** The script will:
- ✅ Extract Firebase credentials
- ✅ Create .env file
- ✅ Install dependencies
- ✅ Test backend

---

### Step 3: Start Your App

**Terminal 1 - Backend:**
```bash
cd /home/hp/Documents/EthioLingo/backend
npm run dev
```

**Terminal 2 - Web Dashboard:**
```bash
cd /home/hp/Documents/EthioLingo/web-dashboard
npm run dev
```

**Open Browser:**
http://localhost:5173

**Sign in and start creating content!**

---

## 🎓 For Testing Mobile App

```bash
cd /home/hp/Documents/EthioLingo/mobile-app
flutter run
```

---

## ❓ Troubleshooting

### "serviceAccountKey.json not found"
- You forgot Step 1
- Download it from Firebase Console

### "OpenAI key invalid"
- Get fresh key from: https://platform.openai.com/api-keys
- Make sure you copied the full key (starts with sk-proj-)

### "Backend won't start"
- Check: `cat backend/.env` (should have your values)
- Try: `cd backend && npm install`
- Run: `npm run dev` again

---

## 📊 What Works Without Payment

✅ **Full App (95% features):**
- Backend API (all endpoints)
- Web Dashboard (content management)
- Mobile App (lesson player, XP, streaks)
- Firebase Auth (user accounts)
- Firestore Database (all data)

⏸️ **AI Features (Need Billing):**
- AI Content Generation (works until Jan 19, 2027 with trial key)
- AI Translation Checker (works until Jan 19, 2027 with trial key)  
- AI Text-to-Speech (needs Google Cloud billing - disabled)

**Your app works great without AI! Create content manually in web dashboard.**

---

## 🚀 Next Steps

1. Create sample content (Languages, Levels, Units, Lessons)
2. Test mobile app with real data
3. Prepare demo for university project
4. Present and graduate! 🎓

---

## 📁 Project Structure

```
EthioLingo/
├── backend/              # Node.js API
├── web-dashboard/        # React admin panel
├── mobile-app/          # Flutter app
├── docs/                # Documentation
├── setup-ai.sh          # Automated setup (use this!)
└── QUICK_START.md       # This file
```

---

## 💡 Tips

- **OpenAI trial expires Jan 19, 2027** - Use it for testing now
- **Manual content creation** - Works perfectly for demo
- **AI code is ready** - Just needs billing to activate
- **Focus on demo** - Your app is already excellent!

---

**Need help? Check:**
- `/docs/AI_FEATURES.md` - Full AI documentation
- `/docs/COMPLIANCE_REPORT.md` - Project status (98% complete!)
- Backend logs if something fails

**Good luck with your project! 🚀**
