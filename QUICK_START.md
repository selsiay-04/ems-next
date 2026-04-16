# ⚡ Quick Start: Firebase Auth Setup

## CRITICAL: Create Admin User First

### Step 1: Create Admin User in Firebase Console
1. Open https://console.firebase.google.com
2. Select **ems-05** project
3. Go to **Authentication** → **Users** tab
4. Click **"Add user"** (blue button, top right)
5. Enter:
   - **Email**: `selsiay04@gmail.com`
   - **Password**: (Create a strong password, e.g., `AdminPass123!`)
6. Click **"Create user"**

✅ **Done!** Admin user is now created

---

## Step 2: Test Login
1. Open your app at `http://localhost:3000/login`
2. Enter:
   - **Email**: `selsiay04@gmail.com`
   - **Password**: (the password you just set)
3. Click **"Sign In"**

### Expected Results:
- ✅ Login succeeds (no error)
- ✅ Redirects to `/admin` automatically
- ✅ Admin dashboard displays user info

---

## Step 3: Create Employee Users

### Option A: Add Employees via Admin Panel (Recommended)
1. Click **"Add Employee"** from sidebar or go to `/admin/add-employee`
2. Enter employee details:
   - Name: (e.g., "John Doe")
   - Email: (e.g., "john.doe@company.com")
   - Password: (auto-generate or set)
   - Role: Select "employee"
3. Click **"Create Employee"**
4. Employee receives login credentials via email (or manually provide them)
5. Employee can now log in at `/login`

### Option B: Create Manually in Firebase
1. Go to Firebase Console → Authentication → Users
2. Click **"Add user"**
3. Enter employee email and password
4. **Then add to Firestore**:
   - Go to Firestore → Collection `users` → Add Document
   - Document ID = Employee's Firebase UID (from Users tab)
   - Add fields:
     ```
     firstName: "John"
     lastName: "Doe"
     email: "john.doe@company.com"
     role: "employee"
     createdAt: (current date)
     employeeId: "EMP-12345"
     department: "Internal"
     ```

---

## Step 4: Test Employee Login
1. Open `/login` in a new incognito window (or sign out first)
2. Enter employee email and password
3. Click **"Sign In"**

### Expected Results:
- ✅ Login succeeds
- ✅ Redirects to `/dashboard` automatically
- ✅ Employee dashboard displays

---

## Troubleshooting

### "Invalid email or password" Error?
1. ✅ Check email exists in Firebase Auth (case doesn't matter)
2. ✅ Verify password is correct (note: Firebase is case-sensitive for passwords)
3. ✅ User should exist in `users` Firestore collection (for role detection)
4. ✅ Check browser console (F12) for detailed error messages

### "No Firestore doc found" Warning?
**This is OK!** The app has a fallback:
- If email matches `NEXT_PUBLIC_ADMIN_EMAIL` → role = admin
- Otherwise → role = employee

### Session Not Persisting?
- Clear browser cache and cookies
- Ensure `.env.local` has all Firebase credentials
- Check browser DevTools → Application → Cookies

---

## File Changes Made

### New Files Created:
- ✅ `middleware.ts` - Route protection
- ✅ `app/admin/layout.tsx` - Admin route protection
- ✅ `app/admin/page.tsx` - Admin dashboard
- ✅ `FIREBASE_AUTH_SETUP.md` - Detailed setup guide
- ✅ `QUICK_START.md` - This file

### Files Modified:
- ✅ `providers/AuthProvider.tsx` - Enhanced role detection
- ✅ `app/login/page.tsx` - Better error handling
- ✅ `lib/firebase.ts` - No changes needed
- ✅ `.env.local` - Already configured

---

## Key Features Implemented

✅ **Email Normalization** - Converts emails to lowercase automatically
✅ **Role-Based Routing**:
   - Admin → `/admin`
   - Employee → `/dashboard`
✅ **Session Persistence** - Users stay logged in
✅ **Protected Routes** - Unauthorized access redirects to login
✅ **Error Handling** - Clear error messages for login failures
✅ **Admin Dashboard** - Shows user info and quick links
✅ **Employee Creation** - Server-side user creation via admin panel

---

## Common Firebase URLs

- **Firebase Console**: https://console.firebase.google.com/project/ems-05
- **Authentication**: https://console.firebase.google.com/project/ems-05/authentication
- **Firestore**: https://console.firebase.google.com/project/ems-05/firestore
- **Realtime Database**: https://console.firebase.google.com/project/ems-05/database

---

## Important Notes

⚠️ **Firestore Rules Expiry**: Current rules expire on Apr 29, 2026. Update before then.
⚠️ **Emails Are Case-Insensitive**: App normalizes to lowercase
⚠️ **Passwords Are Case-Sensitive**: Password must match exactly
⚠️ **Firebase Auth** is internet-required: Cannot work offline

---

## ✅ You're All Set!

Your Firebase authentication is now fully configured. Follow the steps above to create users and test the system.

For advanced configuration, see `FIREBASE_AUTH_SETUP.md`.
