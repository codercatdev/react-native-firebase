# Firebase Setup & Deployment Guide

## ✅ What's Been Updated

### 1. **Modular API Migration (v22+)**
All Firebase code now uses the modular API:
- **Auth**: `getAuth()`, `onAuthStateChanged()`, `signInAnonymously()`, `signOut()`
- **Firestore**: `getFirestore()`, `collection()`, `query()`, `where()`, `orderBy()`, `onSnapshot()`, `addDoc()`, `updateDoc()`, `deleteDoc()`, `doc()`, `serverTimestamp()`

### 2. **Files Updated**
- ✅ `contexts/auth-context.tsx` - Using modular auth API
- ✅ `app/(tabs)/todos.tsx` - Using modular Firestore API
- ✅ `firestore.rules` - Security rules created

## 🔐 Deploy Firestore Security Rules

### Option 1: Firebase Console (Recommended)
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: **fir-expo-app-84926**
3. Navigate to **Firestore Database** → **Rules**
4. Copy the contents from `firestore.rules`
5. Paste into the rules editor
6. Click **Publish**

### Option 2: Firebase CLI
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (first time only)
firebase init firestore
# Select your project: fir-expo-app-84926
# Accept default for firestore.rules
# Accept default for firestore.indexes.json

# Deploy rules
firebase deploy --only firestore:rules
```

## 📋 Security Rules Summary

The `firestore.rules` file ensures:
- ✅ Users can only read/write their own todos
- ✅ Anonymous users are fully supported
- ✅ Field validation (text: 1-500 chars, completed: boolean)
- ✅ Users cannot modify `userId` or `createdAt` fields
- ✅ Protected against unauthorized access

## 🚀 Running the App

```bash
# iOS
pnpm ios

# Android
pnpm android
```

## 🧪 Testing

1. **Open the Todos tab**
2. **Click "Sign In Anonymously"**
3. **Add a todo** - Should work ✅
4. **Toggle completion** - Should work ✅
5. **Delete a todo** - Should work ✅

## 📝 Notes

- The app automatically initializes Firebase using native config files
- Anonymous auth is enabled by default
- Todos are stored in Firestore with real-time sync
- Each user's data is completely isolated

## 🔍 Verify Rules Are Applied

After deploying, test in Firebase Console:
1. Go to **Firestore Database** → **Rules** → **Simulator**
2. Test scenarios:
   - Read own todo: ✅ Should allow
   - Read another user's todo: ❌ Should deny
   - Create todo with valid data: ✅ Should allow
   - Create todo with invalid userId: ❌ Should deny

## 🆘 Troubleshooting

**Issue**: "Permission denied" errors
- **Solution**: Make sure Firestore rules are deployed

**Issue**: Migration warnings in console
- **Solution**: Already fixed! All code uses modular API (v22+)

**Issue**: "Firebase not initialized"
- **Solution**: Ensure `GoogleService-Info.plist` (iOS) and `google-services.json` (Android) are in correct locations
