"use client";

import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, initialized } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Only redirect after auth is fully initialized
    if (initialized && !loading && !user && !hasRedirected.current) {
      console.log("Dashboard layout: No authenticated user, redirecting to login");
      hasRedirected.current = true;
      router.push("/login");
    }
  }, [user, loading, initialized, router]);

  // Show loading while auth is initializing
  if (!initialized || loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, return null (redirect will happen via useEffect)
  if (!user) {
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
