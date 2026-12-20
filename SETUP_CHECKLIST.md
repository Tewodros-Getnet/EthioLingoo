# ✅ EthioLingo Setup Checklist

**Copy-paste these commands and check them off as you go.**

---

## Part 1: Things ONLY YOU Can Do

### [ ] Task 1: Download Firebase Service Account Key

**Instructions:**
1. Open browser: https://console.firebase.google.com/
2. Click project: "ethiolingo-5927b"
3. Click gear icon (⚙️) → "Project settings"
4. Click "Service accounts" tab
5. Click "Generate new private key"
6. Click "Generate key"
7. File downloads to ~/Downloads

**Copy-paste this command:**
```bash
mv ~/Downloads/ethiolingo-5927b-*.json /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json
```

**Verify it worked:**
```bash
ls -la /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json
```

You should see the file listed.

---

### [ ] Task 2: Get OpenAI API Key Ready

**Instructions:**
1. Open: https://platform.openai.com/api-keys
2. Click on "EthioLingo" key
3. Click copy icon
4. Keep it in clipboard (you'll paste it in next step)

---

## Part 2: Run Automated Setup (I Did This For You)

### [ ] Task 3: Run Setup Script

**Copy-paste this command:**
```bash
cd /home/hp/Documents/EthioLingo
./setup-ai.sh
```

**When it asks "OpenAI Key:"**
- Paste the key you copied in Task 2
- Press Enter

**Expected output:**
```
✅ Setup Complete!
```

If you see errors, check Tasks 1 & 2 were done correctly.

---

## Part 3: Test Everything Works

### [ ] Task 4: Start Backend

**Terminal 1 - Copy-paste:**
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

**Leave this terminal running!**

---

### [ ] Task 5: Start Web Dashboard

**Terminal 2 - Copy-paste:**
```bash
cd /home/hp/Documents/EthioLingo/web-dashboard
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

**Leave this terminal running too!**

---

### [ ] Task 6: Open Browser and Test

**Copy-paste this in browser:**
```
http://localhost:5173
```

**You should see:** EthioLingo login screen

**Try:**
- Create an account
- Sign in
- Navigate around the dashboard

**If you see the dashboard, everything works!** ✅

---

## Part 4: Optional - Test Mobile App

### [ ] Task 7: Connect Phone and Run Flutter App

**Terminal 3 - Copy-paste:**
```bash
cd /home/hp/Documents/EthioLingo/mobile-app
flutter run
```

**Choose your device when prompted.**

**Expected:** App installs on your phone/emulator

---

## 🎯 Completion Status

After finishing all tasks:

- [ ] Backend running ✅
- [ ] Web dashboard running ✅
- [ ] Can sign in ✅
- [ ] Can create content ✅
- [ ] Mobile app works ✅

**All checked? You're done! 🎉**

---

## 🆘 If Something Fails

### Error: "serviceAccountKey.json not found"
**Fix:** Go back to Task 1, download the file again

### Error: "OpenAI key invalid"  
**Fix:** Go to https://platform.openai.com/api-keys and copy the full key

### Error: "Port 3000 already in use"
**Fix:** 
```bash
killall node
cd /home/hp/Documents/EthioLingo/backend
npm run dev
```

### Error: "Firebase connection failed"
**Fix:**
```bash
cat /home/hp/Documents/EthioLingo/backend/.env
```
Check if FIREBASE_PROJECT_ID=ethiolingo-5927b

### Web dashboard shows blank screen
**Fix:**
```bash
cd /home/hp/Documents/EthioLingo/web-dashboard
npm install
npm run dev
```

---

## 📞 Still Stuck?

1. Check backend terminal for error messages
2. Check web-dashboard terminal for error messages
3. Check `/home/hp/Documents/EthioLingo/QUICK_START.md`
4. Check `/home/hp/Documents/EthioLingo/docs/AI_FEATURES.md`

---

## ✅ Success Checklist

**Copy these commands to verify everything:**

```bash
# 1. Check .env file exists
ls -la /home/hp/Documents/EthioLingo/backend/.env

# 2. Check serviceAccountKey.json exists
ls -la /home/hp/Documents/EthioLingo/backend/serviceAccountKey.json

# 3. Check backend dependencies
cd /home/hp/Documents/EthioLingo/backend && npm list | grep express

# 4. Check web dashboard dependencies
cd /home/hp/Documents/EthioLingo/web-dashboard && npm list | grep react

# 5. Test backend health endpoint
curl http://localhost:3000/health
```

**All commands work? Perfect! 🎉**

---

**Time estimate:** 10-15 minutes total

**Difficulty:** Easy (just copy-paste commands)

**Result:** Fully working EthioLingo app ready for demo!
