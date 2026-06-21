"use client";

import { useState } from "react";
import axios from "axios";
import { ShieldAlert, UploadCloud, FileText, CheckCircle, AlertTriangle, Download } from "lucide-react";
export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState("");
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://cyber-forensic-saas.onrender.com";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResults(null);
      setError("");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Send the file to our Python Backend!
      const response = await axios.post(`${API_URL}/api/analyze-document`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResults(response.data);
    } catch (err) {
      setError("Failed to analyze document. Make sure your backend is running!");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      {/* HEADER */}
      <header className="flex items-center space-x-3 mb-10 border-b border-slate-800 pb-5">
        <ShieldAlert className="text-emerald-500 w-8 h-8" />
        <h1 className="text-2xl font-bold tracking-wider text-white">FORENSIC<span className="text-emerald-500">AI</span> TRIAGE</h1>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN: UPLOAD ZONE */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col items-center justify-center min-h-[300px]">
          <h2 className="text-xl font-semibold mb-4 text-white w-full">1. Upload Evidence</h2>
          
          <label className="w-full flex flex-col items-center px-4 py-10 bg-slate-950 text-slate-400 rounded-lg shadow-inner tracking-wide uppercase border border-slate-700 cursor-pointer hover:bg-slate-800 transition-colors border-dashed">
            <UploadCloud className="w-10 h-10 mb-3 text-emerald-500" />
            <span className="mt-2 text-sm leading-normal">
              {file ? file.name : "Select a PDF file"}
            </span>
            <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
          </label>

          <button 
            onClick={handleUpload}
            disabled={!file || loading}
            className={`mt-6 w-full py-3 rounded-lg font-bold transition-all ${
              !file || loading ? "bg-slate-700 text-slate-500 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            }`}
          >
            {loading ? "Scanning Document..." : "Analyze Document"}
          </button>
          
          {error && <p className="text-red-400 mt-4 text-sm flex items-center"><AlertTriangle className="w-4 h-4 mr-2" />{error}</p>}
        </div>

        {/* RIGHT COLUMN: RESULTS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-white flex items-center">
            <FileText className="w-5 h-5 mr-2 text-slate-400" />
            2. Triage Report
          </h2>

          {!results && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50 pb-10">
              <ShieldAlert className="w-16 h-16 mb-4" />
              <p>Awaiting document for analysis...</p>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center text-emerald-500 pb-10">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mb-4"></div>
              <p className="animate-pulse">Extracting PII Entities...</p>
            </div>
          )}

          {results && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-sm text-slate-400">Database ID:</span>
                <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">{results.database_id || "Not saved (RLS error?)"}</span>
              </div>
              
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-sm text-slate-400">Status:</span>
                <span className="text-emerald-400 flex items-center text-sm"><CheckCircle className="w-4 h-4 mr-1"/> Processed Successfully</span>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-sm text-slate-400">PII Entities Found:</span>
                <span className="text-xl font-bold text-red-400">{results.pii_found_count}</span>
              </div>
              {/* EXPORT BUTTONS */}
              <div className="flex gap-4 mt-4">
                <a 
                  href={`${API_URL}/api/export/${results.database_id}?format=csv`}
                  download
                  className="flex-1 flex items-center justify-center py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-600 transition-colors text-sm font-semibold"
                >
                  <Download className="w-4 h-4 mr-2 text-emerald-400" />
                  Export CSV
                </a>
                <a 
                  href={`${API_URL}/api/export/${results.database_id}?format=json`}
                  target="_blank"
                  className="flex-1 flex items-center justify-center py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-600 transition-colors text-sm font-semibold"
                >
                  <Download className="w-4 h-4 mr-2 text-blue-400" />
                  Export JSON
                </a>
              </div>

              <div className="mt-6 border-t border-slate-800 pt-4">
                <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Detected Entities</h3>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                  {results.data.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-slate-800 rounded-md border border-slate-700 hover:border-slate-600 transition-colors">
                      <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                        item.type === 'SSN' ? 'bg-red-900/50 text-red-400' : 
                        item.type === 'Credit Card' ? 'bg-orange-900/50 text-orange-400' : 
                        'bg-blue-900/50 text-blue-400'
                      }`}>
                        {item.type}
                      </span>
                      <span className="font-mono text-sm text-slate-200">{item.value}</span>
                    </div>
                  ))}
                  {results.data.length === 0 && (
                    <p className="text-slate-500 text-sm italic">No sensitive data detected in this document.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}