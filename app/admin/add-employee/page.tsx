"use client";

import { useFormStatus } from "react-dom";
import { createEmployee } from "./actions";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus, Shield, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { toast, Toaster } from "sonner";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 ${
        pending ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 active:scale-95"
      }`}
    >
      <UserPlus className="w-5 h-5" />
      {pending ? "Creating Employee..." : "Create Employee Account"}
    </button>
  );
}

export default function AddEmployeePage() {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleCreateAction(formData: FormData) {
    setError(null);
    const result = await createEmployee(formData);

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
    } else {
      toast.success("Employee created successfully!");
      // Reset form if possible or redirect
      router.refresh();
      const form = document.querySelector("form") as HTMLFormElement;
      form?.reset();
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-10 font-[family-name:var(--font-geist-sans)]">
      <Toaster position="top-right" richColors />
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/dashboard"
            className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 leading-tight">Add New Employee</h1>
            <p className="text-gray-500">Create a secure account for your team member</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-500/5 border border-gray-100 p-8">
          <form action={handleCreateAction} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded flex items-start gap-2 animate-pulse">
                <span className="font-bold">Error:</span> {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-gray-400" /> Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50 hover:bg-white text-gray-900"
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" /> System Role
                </label>
                <select
                  name="role"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50 hover:bg-white text-gray-900"
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" /> Email Address
              </label>
              <input
                name="email"
                type="email"
                placeholder="employee@company.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50 hover:bg-white text-gray-900"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Lock className="w-4 h-4 text-gray-400" /> Initial Password
              </label>
              <input
                name="password"
                type="password"
                placeholder="Temporary password (min. 6 chars)"
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none bg-gray-50 hover:bg-white text-gray-900"
              />
              <p className="text-xs text-gray-400">Share this password securely with the employee.</p>
            </div>

            <div className="pt-4">
              <SubmitButton />
            </div>
          </form>
        </div>

        <div className="mt-8 p-6 bg-blue-50 rounded-2xl border border-blue-100">
          <h3 className="text-sm font-bold text-blue-800 mb-2 uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4" /> Admin Instructions
          </h3>
          <p className="text-sm text-blue-700 leading-relaxed">
            When you click "Create Employee Account", the system will instantly create a Firebase Authentication account and a corresponding Firestore profile. The employee can then log in using the email and password you provided.
          </p>
        </div>
      </div>
    </div>
  );
}
