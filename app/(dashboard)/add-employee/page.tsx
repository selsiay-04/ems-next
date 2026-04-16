"use client";

import { useState, useEffect } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { firebaseConfig } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { UserPlus, Sparkles, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from 'sonner';

export default function AddEmployeePage() {
  const router = useRouter();
  const { role } = useAuth() as any;

  useEffect(() => {
    if (role && role !== "admin") {
      router.push("/dashboard");
    }
  }, [role, router]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee"
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => 
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Creating employee with data:", formData);
      const secondaryApp = getApps().find(app => app.name === "SecondaryApp") || initializeApp(firebaseConfig, "SecondaryApp");
      const secondaryAuth = getAuth(secondaryApp);
      
      console.log("Creating user in secondary auth");
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, formData.password);
      const newUserId = userCredential.user.uid;
      console.log("New user created:", newUserId);
      
      await signOut(secondaryAuth);
      console.log("Signed out from secondary auth");

      // Firestore removed: role assignment is now determined in AuthProvider by email.
      toast.success("Employee created successfully! (Auth account created)");
      router.push("/employees");
      
    } catch (err: any) {
      console.error("Error creating employee:", err);
      
      let errorMessage = "An unexpected error occurred. Please try again.";
      
      if (err.code === "auth/email-already-in-use") {
        errorMessage = "Employee already exists with this email";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      } else if (err.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use at least 6 characters";
      } else if (err.code === "auth/operation-not-allowed") {
        errorMessage = "Account creation is currently disabled";
      } else if (err.code === "auth/too-many-requests") {
        errorMessage = "Too many requests. Please try again later";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (role !== "admin") return null;

  return (
    <div className="max-w-4xl mx-auto py-12 animate-in fade-in zoom-in-95 duration-1000">
      <div className="bg-white rounded-[4rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden text-gray-800">
        <div className="bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 p-12 text-white flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
               Add Employee <UserPlus className="text-blue-400" />
            </h1>
            <p className="text-xl font-medium opacity-60 tracking-tight italic">Create a new employee account.</p>
          </div>
          <button onClick={() => router.push("/employees")} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-black text-sm transition-all border border-white/10 backdrop-blur-md">
            &larr; Back to Employees
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-12 space-y-12 text-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 text-gray-800">
            <FormField label="Name" name="name" value={formData.name} onChange={handleChange} placeholder="Employee Name" />
            <FormField label="Email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="employee@example.com" />
            <FormField label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" />
            
            <div className="space-y-4">
              <label className="block text-sm font-black text-gray-600 uppercase tracking-widest">Role</label>
              <select name="role" value={formData.role} onChange={handleChange} className="w-full p-5 bg-gray-50 border-2 border-gray-100 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-gray-900 font-black text-lg transition-all appearance-none cursor-pointer">
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          
          <div className="pt-10 border-t border-gray-100 text-gray-800">
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white p-7 rounded-[2rem] font-black text-2xl transition-all shadow-2xl shadow-blue-600/20 active:scale-95 disabled:bg-gray-400 uppercase tracking-[0.2em]">
              {loading ? "Creating..." : "Create Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, name, type = "text", value, onChange, placeholder }: any) {
  return (
    <div className="space-y-4 text-gray-800">
      <label className="block text-sm font-black text-gray-600 uppercase tracking-widest">{label}</label>
      <input 
        type={type} 
        name={name} 
        required 
        value={value} 
        onChange={onChange} 
        className="w-full p-5 bg-gray-50 border-2 border-gray-100 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-gray-900 font-black text-lg transition-all" 
        placeholder={placeholder} 
      />
    </div>
  );
}
