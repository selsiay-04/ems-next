"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, loading, initialized } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Only redirect after auth is fully initialized
    if (initialized && !loading && !hasRedirected.current) {
      if (!user) {
        console.log("Admin layout: No authenticated user, redirecting to login");
        hasRedirected.current = true;
        router.push("/login");
      } else if (role && role !== "admin") {
        console.log("Admin layout: User is not admin, redirecting to dashboard");
        hasRedirected.current = true;
        router.push("/dashboard");
      }
    }
  }, [user, role, loading, initialized, router]);

  // Show loading while auth is initializing
  if (!initialized || loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated or not admin, return null (redirect will happen via useEffect)
  if (!user || role !== "admin") {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6 lg:p-8 ml-64">
        {children}
      </main>
    </div>
  );
}
