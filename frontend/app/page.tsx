"use client";

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import AuthGate from "@/components/AuthGate";
import DashboardHeader from "@/components/DashboardHeader";
import UploadZone from "@/components/UploadZone";
import ReviewWorkspace from "@/components/ReviewWorkspace";
import CaseDashboard from "@/components/CaseDashboard";


const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [session, setSession] = useState<any>(null);
  
  // Dashboard State
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [editableData, setEditableData] = useState<any[]>([]);
  const [isApproved, setIsApproved] = useState(false);

  // Check Login Status
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    supabase.auth.onAuthStateChange((_event, session) => setSession(session));
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setFile(null);
    setResults(null);
  };

  const handleUploadSuccess = (uploadedFile: File, url: string, rawResults: any, initialData: any[]) => {
    setFile(uploadedFile);
    setFileUrl(url);
    setResults(rawResults);
    setEditableData(initialData);
    setIsApproved(false);
  };
  const handleOpenHistoricalDocument = (doc: any, historicalData: any[]) => {
    // Reconstruct the "results" object so the ReviewWorkspace understands it
    const reconstructedResults = { database_id: doc.id };
    
    // We don't have the physical file locally anymore, so we pass dummy data for the PDF viewer (for now)
    setFile(new File([""], doc.filename)); 
    setFileUrl(doc.storage_path); // We will fix this in the next step!
    
    setResults(reconstructedResults);
    setEditableData(historicalData);
    setIsApproved(doc.review_status === "Completed"); // If already approved, lock it
  };

  // 1. Show Login Screen if not logged in
  if (!session) return <AuthGate />;

  // 2. Show the Main Application
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      
      <DashboardHeader 
        userEmail={session.user.email} 
        onLogout={handleLogout} 
        isApproved={isApproved} 
      />

      {!results ? (
        <>
          <UploadZone API_URL={API_URL} userId={session.user.id} onUploadSuccess={handleUploadSuccess} />
          <CaseDashboard API_URL={API_URL} userId={session.user.id} onOpenDocument={handleOpenHistoricalDocument} />
        </>
      ) : (
        <ReviewWorkspace 
          file={file} 
          fileUrl={fileUrl} 
          results={results} 
          initialData={editableData} 
          API_URL={API_URL} 
          onApproved={() => setIsApproved(true)} 
        />
      )}
      
    </div>
  );
}