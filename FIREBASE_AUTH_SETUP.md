# Firebase Authentication Setup Guide for EMS

## Overview
This guide explains how to set up Firebase authentication for the EMS application with role-based access control.

## Current Setup

### Firebase Configuration
- **Project ID**: ems-05
- **Auth Domain**: ems-05.firebaseapp.com
- **Primary Collection**: `users` (Firestore)

### Environment Variables (.env.local)
```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAesO2YfM0nAxF_YkRsSp8cvdWR0cPcA1Q
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ems-05.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=ems-05
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=ems-05.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=476992597447
NEXT_PUBLIC_FIREBASE_APP_ID=1:476992597447:web:e765786311f16f1692bde2
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-3WWGTW3SRZ
NEXT_PUBLIC_ADMIN_EMAIL=selsiay04@gmail.com
```

## Setting Up Users

### Method 1: Create Admin User in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project `ems-05`
3. Go to **Authentication** → **Users**
4. Click **Add user**
5. Enter:
   - Email: `selsiay04@gmail.com`
   - Password: (set your desired password)
6. Click **Create user**

### Method 2: Create Users via the App

Currently, the app requires authentication to access the add-employee page. To create a user:

1. First, manually create the admin user via Firebase Console (Method 1)
2. Sign in with admin account
3. Navigate to `/admin/add-employee`
4. Fill in employee details to create additional users

The `createEmployee` server action automatically:
- Creates user in Firebase Authentication
- Stores user data in Firestore under `users` collection with their role

## Authentication Flow

### Login Process
1. User enters email and password
2. Email is normalized to lowercase
3. `signInWithEmailAndPassword()` authenticates with Firebase
4. `AuthProvider` fetches user's role from Firestore `users` collection
5. Role-based redirect:
   - **Admin** → `/admin` (admin dashboard)
   - **Employee** → `/dashboard` (employee dashboard)

### Role Determination (in order)
1. Check Firestore `users/{uid}` document for `role` field
2. If no Firestore doc: check if email matches `NEXT_PUBLIC_ADMIN_EMAIL`
3. Default fallback: `employee`

## File Structure

### Authentication Files
- **`lib/firebase.ts`** - Client-side Firebase initialization
- **`lib/firebase-admin.ts`** - Server-side Firebase Admin
- **`providers/AuthProvider.tsx`** - Auth state management context
- **`app/login/page.tsx`** - Login form with validation
- **`middleware.ts`** - Route protection middleware

### Protected Layouts
- **`app/(dashboard)/layout.tsx`** - Protects all dashboard routes
- **`app/admin/layout.tsx`** - Protects admin routes (admins only)

### Server Actions
- **`app/admin/add-employee/actions.ts`** - Creates new employees

## Firestore Schema

### Collection: `users`
Document ID = Firebase Auth UID

```json
{
  "uid": "user-uid",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@company.com",
  "role": "employee|admin",
  "createdAt": "2024-01-01T00:00:00Z",
  "employeeId": "EMP-12345",
  "department": "Internal"
}
```

## Testing the Setup

### Test Admin Login
```
Email: selsiay04@gmail.com
Password: (your password)
Expected: Redirects to /admin
```

### Create Test Employee
1. Log in as admin
2. Go to `/admin/add-employee`
3. Fill form with employee details
4. Employee data is saved to Firestore
5. Employee can now log in with provided credentials

## Troubleshooting

### "Invalid email or password" Error

**Common Causes:**
1. User doesn't exist in Firebase Auth
   - **Solution**: Create user in Firebase Console or via admin form

2. Wrong password
   - **Solution**: Check credentials; reset password in Firebase Console if needed

3. Email case mismatch
   - **Solution**: App now normalizes emails to lowercase; ensure consistency

4. Firebase not initialized
   - **Solution**: Check browser console for errors; verify environment variables

### Console Logs to Check
Browser console (F12) should show:
```
Auth state changed: selsiay04@gmail.com
Fetching role for user: [uid]
User data found: admin|employee
```

## Server-Side Admin Setup

For server functions to work, ensure `.env.local` includes:
```
FIREBASE_PROJECT_ID=ems-05
FIREBASE_CLIENT_EMAIL=your-service-account-email@ems-05.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY=your-private-key
```

Get these from:
1. Firebase Console → Project Settings → Service Accounts
2. Click "Generate New Private Key"
3. Copy values to `.env.local`

## Security Rules (Firestore)

Current rules allow read/write until April 29, 2026. Update rules in Firebase Console for production:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth.uid == uid || request.auth.uid exists;
      allow write: if request.auth.uid == uid || request.auth.uid == "admin-uid";
    }
  }
}
```

## Next Steps

1. ✅ Use Firebase Console to create the admin user
2. ✅ Test login with admin credentials
3. ✅ Create employees via admin panel
4. ✅ Test employee login and dashboard access
5. ✅ Update Firestore security rules for production

## Key Features

- ✅ Email normalization (lowercase)
- ✅ Automatic role detection
- ✅ Session persistence
- ✅ Role-based routing
- ✅ Protected routes
- ✅ Detailed error messages
- ✅ Loading states
- ✅ Server-side user creation
