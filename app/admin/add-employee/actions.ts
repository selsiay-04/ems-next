"use server";

import { adminAuth } from "@/lib/firebase-admin";

export async function createEmployee(formData: FormData) {
  const name = (formData.get("name") ?? formData.get("1_name") ?? "").toString().trim();
  const email = (formData.get("email") ?? formData.get("1_email") ?? "").toString().trim();
  const password = (formData.get("password") ?? formData.get("1_password") ?? "").toString();
  const role = (formData.get("role") ?? formData.get("1_role") ?? "employee").toString();

  if (!name || !email || !password) {
    return { error: "Name, email, and password are required." };
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  // Validate password strength
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }

  try {
    const userRecord = await adminAuth.createUser({
      email: email.toLowerCase(),
      password,
      displayName: name,
    });

    // If Firestore is not available/removed, skip data write and rely on auth-only user.
    // This keeps the app Firestore-free and avoids errors if Firestore is disabled.

    return { success: true, uid: userRecord.uid, email: userRecord.email, role };
  } catch (error: any) {
    console.error("Error creating employee:", error);

    let userFriendlyMessage = "An error occurred while creating the account. Please try again.";

    if (error?.code) {
      switch (error.code) {
        case "auth/email-already-exists":
        case "auth/email-already-in-use":
          userFriendlyMessage = "Employee already exists with this email.";
          break;
        case "auth/invalid-email":
          userFriendlyMessage = "Invalid email address.";
          break;
        case "auth/weak-password":
          userFriendlyMessage = "Password is too weak. Please use at least 6 characters.";
          break;
        case "auth/operation-not-allowed":
          userFriendlyMessage = "Account creation is currently disabled. Please contact the administrator.";
          break;
        case "auth/invalid-display-name":
          userFriendlyMessage = "Please enter a valid name.";
          break;
        default:
          userFriendlyMessage = error.message || userFriendlyMessage;
      }
    } else if (typeof error?.message === "string") {
      if (error.message.includes("already in use")) {
        userFriendlyMessage = "Employee already exists with this email.";
      } else {
        userFriendlyMessage = error.message;
      }
    }

    return { error: userFriendlyMessage };
  }
}

