# Firestore Security Rules Deployment Guide

## Overview
This file contains Firestore security rules for the todo app with Firebase anonymous authentication.

## Rules Summary

### Todos Collection (`/todos/{todoId}`)
- **Read**: Authenticated users can only read their own todos
- **Create**: Authenticated users can create todos with:
  - Required fields: `text`, `completed`, `userId`, `createdAt`
  - `text` must be a string between 1-500 characters
  - `completed` must be a boolean
  - `userId` must match the authenticated user's ID
- **Update**: Authenticated users can only update their own todos
  - Only `text` and `completed` fields can be modified
  - Same validation rules apply
- **Delete**: Authenticated users can only delete their own todos

## Deploying Rules

### Option 1: Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `fir-expo-app-84926`
3. Navigate to **Firestore Database** → **Rules**
4. Copy the contents of `firestore.rules` into the editor
5. Click **Publish**

### Option 2: Firebase CLI
```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project (if not already done)
firebase init firestore

# Deploy the rules
firebase deploy --only firestore:rules
```

## Testing Rules

### Valid Operations (should succeed):
```javascript
// User creates their own todo
{
  text: "Buy groceries",
  completed: false,
  userId: "current-user-id",
  createdAt: serverTimestamp()
}

// User updates their own todo
{
  completed: true  // or text: "Updated text"
}
```

### Invalid Operations (should fail):
```javascript
// User tries to create todo for another user
{
  text: "Hack",
  completed: false,
  userId: "another-user-id",  // ❌ Fails
  createdAt: serverTimestamp()
}

// User tries to modify userId
{
  userId: "another-user-id"  // ❌ Fails
}

// Text too long
{
  text: "a".repeat(501)  // ❌ Fails (max 500 chars)
}
```

## Security Features
✅ Users can only access their own todos  
✅ Anonymous users are treated as authenticated users  
✅ Field validation prevents invalid data  
✅ Users cannot impersonate others  
✅ Protected against common injection attacks  
✅ All other collections are denied by default  

## Notes
- These rules support anonymous authentication
- Each user's todos are isolated by their `userId`
- The rules prevent users from reading, modifying, or deleting other users' data
- Text length is limited to 500 characters to prevent abuse
