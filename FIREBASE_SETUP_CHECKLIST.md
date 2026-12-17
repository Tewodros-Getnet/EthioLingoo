# Firebase Setup Checklist for EthioLingo

**Firebase Project ID:** `ethiolingo-5927b`  
**Your Email:** tgetnet156@gmail.com

---

## ✅ Completed Steps

- [x] Install Firebase CLI
- [x] Login to Firebase (`firebase login`)
- [x] Firebase project exists (`ethiolingo-5927b`)
- [x] Connected local project to Firebase (`firebase use`)
- [x] Created `.firebaserc` configuration file

---

## 🔄 Next Steps (Complete These in Firebase Console)

### Step 1: Enable Authentication
**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/authentication

- [ ] Go to Authentication
- [ ] Click "Get started"
- [ ] Click "Sign-in method" tab
- [ ] Enable **Email/Password** provider
- [ ] Click "Save"

### Step 2: Create Firestore Database
**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/firestore

- [ ] Go to Firestore Database
- [ ] Click "Create database"
- [ ] Select **Production mode**
- [ ] Choose location: **us-central1** (or closest to you)
- [ ] Click "Enable"
- [ ] Wait for database creation (~2 minutes)

### Step 3: Upgrade to Blaze Plan (Required for Cloud Functions)
**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/usage

- [ ] Click ⚙️ Settings → **Usage and billing**
- [ ] Click "Modify plan"
- [ ] Select **Blaze (Pay as you go)**
- [ ] Add payment method
- [ ] **Set billing alert:** $10/month (recommended)
- [ ] Confirm upgrade

**Free Tier Limits (Generous):**
- Cloud Functions: 2M invocations/month
- Firestore: 1GB storage, 50K reads, 20K writes per day
- Authentication: Unlimited users

### Step 4: Download Firebase Config Files

#### 4.1 Android App (`google-services.json`)
**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/settings/general

- [ ] Go to Project Settings
- [ ] Scroll to "Your apps"
- [ ] Click **Android icon** (Add app)
- [ ] Fill in:
  - **Package name:** `com.ethiolingo.ethiolingo_mobile`
  - **App nickname:** EthioLingo Mobile
  - **Debug signing certificate:** Skip
- [ ] Click "Register app"
- [ ] Download **`google-services.json`**
- [ ] Place file here:
  ```
  /home/hp/Documents/EthioLingo/mobile-app/android/app/google-services.json
  ```
- [ ] Verify file exists:
  ```bash
  ls -la /home/hp/Documents/EthioLingo/mobile-app/android/app/google-services.json
  ```

#### 4.2 Web Dashboard Config
**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/settings/general

- [ ] In Project Settings, scroll to "Your apps"
- [ ] Click **Web icon** `</>`
- [ ] Fill in:
  - **App nickname:** EthioLingo Dashboard
  - **Firebase Hosting:** ✓ Check this
- [ ] Click "Register app"
- [ ] **Copy the config object** (save it):
  ```javascript
  const firebaseConfig = {
    apiKey: "...",
    authDomain: "ethiolingo-5927b.firebaseapp.com",
    projectId: "ethiolingo-5927b",
    storageBucket: "ethiolingo-5927b.appspot.com",
    messagingSenderId: "...",
    appId: "..."
  };
  ```
- [ ] Save this config for later (web-dashboard setup)

---

## 🚀 Deploy to Firebase (Run These Commands)

### Deploy Firestore Security Rules

```bash
cd /home/hp/Documents/EthioLingo
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only firestore:rules
```

Expected output:
```
✔  Deploy complete!
Project Console: https://console.firebase.google.com/project/ethiolingo-5927b/firestore
```

**Checklist:**
- [ ] Rules deployed successfully
- [ ] No errors in console

### Deploy Firestore Indexes

```bash
cd /home/hp/Documents/EthioLingo
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only firestore:indexes
```

Expected output:
```
✔  firestore.indexes: indexes updated
```

**Checklist:**
- [ ] Indexes deployed successfully
- [ ] All 20+ indexes created

### Install Cloud Functions Dependencies

```bash
cd /home/hp/Documents/EthioLingo/firebase-functions
npm install
```

**Checklist:**
- [ ] All dependencies installed
- [ ] No errors during installation
- [ ] `node_modules/` folder created

### Deploy Cloud Functions

```bash
cd /home/hp/Documents/EthioLingo
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only functions
```

**⚠️ Note:** First deployment takes 5-10 minutes!

Expected output:
```
✔  functions[completeLesson] Successful create operation.
✔  functions[submitContentForReview] Successful create operation.
✔  functions[approveContent] Successful create operation.
✔  functions[rejectContent] Successful create operation.
✔  functions[assignRole] Successful create operation.
✔  functions[revokeRole] Successful create operation.
✔  functions[suspendAccount] Successful create operation.
✔  functions[reactivateAccount] Successful create operation.
✔  functions[getSignedUploadUrl] Successful create operation.

✔  Deploy complete!
```

**Checklist:**
- [ ] All 9 functions deployed successfully
- [ ] No errors in deployment
- [ ] Can see functions in console: https://console.firebase.google.com/project/ethiolingo-5927b/functions

---

## 👤 Create Initial Super Admin User

### Method 1: Firebase Console (Easier)

**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/authentication/users

1. **Create User:**
   - [ ] Go to Authentication → Users
   - [ ] Click "Add user"
   - [ ] Email: `admin@ethiolingo.com` (or your email)
   - [ ] Password: (choose a strong password)
   - [ ] Click "Add user"
   - [ ] **Copy the User UID** (looks like: `xYz123AbC...`)

2. **Assign Super Admin Role:**
   - [ ] Go to Firestore Database: https://console.firebase.google.com/project/ethiolingo-5927b/firestore
   - [ ] Click "Start collection"
   - [ ] Collection ID: `adminRoles`
   - [ ] Click "Next"
   - [ ] Document ID: Paste the **User UID** you copied
   - [ ] Add these fields:

   | Field | Type | Value |
   |---|---|---|
   | `userId` | string | (paste the UID) |
   | `roleName` | string | `superAdmin` |
   | `assignedBy` | string | `system` |
   | `assignedAt` | timestamp | (click "now") |
   | `isActive` | boolean | `true` |
   | `revokedAt` | null | `null` |
   | `revokedBy` | null | `null` |

   - [ ] Click "Save"

3. **Verify:**
   - [ ] Document created in `adminRoles` collection
   - [ ] Document ID matches User UID
   - [ ] All fields correct

### Method 2: Using Firebase CLI (Alternative)

```bash
# Replace <USER_UID> with the actual UID
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase firestore:write adminRoles/<USER_UID> '{
  "userId": "<USER_UID>",
  "roleName": "superAdmin",
  "assignedBy": "system",
  "assignedAt": {"_seconds": 1737000000, "_nanoseconds": 0},
  "isActive": true,
  "revokedAt": null,
  "revokedBy": null
}'
```

---

## ✅ Verify Everything Works

### Test Functions Locally (Optional)

```bash
cd /home/hp/Documents/EthioLingo/firebase-functions
npm run serve
```

Then open: http://localhost:4000

**Checklist:**
- [ ] Emulator UI opens
- [ ] All 9 functions listed
- [ ] Can trigger test calls

### View Deployed Functions

**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/functions

**Checklist:**
- [ ] All 9 functions deployed
- [ ] Functions are in "Active" state
- [ ] No errors in logs

### View Firestore Data

**URL:** https://console.firebase.google.com/project/ethiolingo-5927b/firestore

**Checklist:**
- [ ] Database created
- [ ] `adminRoles` collection exists
- [ ] Super Admin user document exists

---

## 📱 Configure Mobile App

### Edit Flutter Android Configuration

**File:** `/home/hp/Documents/EthioLingo/mobile-app/android/app/build.gradle`

Add at the top (after existing plugins):
```gradle
apply plugin: 'com.google.gms.google-services'
```

**File:** `/home/hp/Documents/EthioLingo/mobile-app/android/build.gradle`

Add to dependencies block:
```gradle
dependencies {
    classpath 'com.android.tools.build:gradle:8.1.0'
    classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlin_version"
    classpath 'com.google.gms:google-services:4.4.0'  // ADD THIS LINE
}
```

**Checklist:**
- [ ] `google-services.json` downloaded and placed
- [ ] `build.gradle` files updated
- [ ] Ready to run: `cd mobile-app && flutter run`

---

## 🌐 Set Up Cloudinary (Optional for now)

**Later:** When you need media upload functionality

1. Sign up: https://cloudinary.com/users/register/free
2. Get credentials from Dashboard
3. Configure in Firebase Functions config:
   ```bash
   firebase functions:config:set \
     cloudinary.cloud_name="YOUR_CLOUD_NAME" \
     cloudinary.api_key="YOUR_API_KEY" \
     cloudinary.api_secret="YOUR_API_SECRET"
   ```

---

## 🎯 Summary Commands (Quick Reference)

```bash
# Navigate to project
cd /home/hp/Documents/EthioLingo

# Deploy everything
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy

# Deploy specific parts
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only functions
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only firestore:rules
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase deploy --only firestore:indexes

# View logs
/home/hp/.nvm/versions/node/v26.15.0/bin/firebase functions:log

# Run emulators
cd firebase-functions && npm run serve
```

---

## 📞 Support

If you encounter issues:
1. Check Firebase Console for errors
2. Run: `firebase functions:log` to view error logs
3. Refer to: `/home/hp/Documents/EthioLingo/SETUP_GUIDE.md`

---

**Last Updated:** $(date)  
**Firebase Project:** ethiolingo-5927b  
**Git Repository:** https://github.com/Tewodros-Getnet/EthioLingo
