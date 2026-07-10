"use client";

import { useState } from "react";
import axios from "axios";
import { ShieldAlert, UploadCloud, FileText, CheckCircle, AlertTriangle, Download, Trash2, Edit2, User, Eye } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [editableData, setEditableData] = useState<any[]>([]);
  const [isApproved, setIsApproved] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setFileUrl(URL.createObjectURL(selectedFile)); // Creates a local URL to view the PDF!
      setResults(null);
      setIsApproved(false);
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
      const response = await axios.post(`${API_URL}/api/analyze-document`, formData);
      setResults(response.data);
      setEditableData(response.data.data); // Copy AI data into our editable state
    } catch (err) {
      setError("Failed to analyze document.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- HUMAN IN THE LOOP FUNCTIONS ---
  const handleEditValue = (index: number, newValue: string) => {
    const newData = [...editableData];
    newData[index].value = newValue;
    setEditableData(newData);
  };

  const handleEditPerson = (index: number, newPerson: string) => {
    const newData = [...editableData];
    newData[index].associated_person = newPerson;
    setEditableData(newData);
  };

  const handleDelete = (index: number) => {
    const newData = [...editableData];
    newData.splice(index, 1);
    setEditableData(newData);
  };

  const handleApproveAll = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/update-document/${results.database_id}`, {
        data: editableData
      });
      setIsApproved(true);
    } catch (err) {
      console.error("Error saving edits", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <header className="flex items-center justify-between mb-8 border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <ShieldAlert className="text-emerald-500 w-8 h-8" />
          <h1 className="text-2xl font-bold tracking-wider text-white">FORENSIC<span className="text-emerald-500">AI</span> WORKSPACE</h1>
        </div>
        {isApproved && (
          <span className="bg-emerald-900/50 text-emerald-400 px-4 py-2 rounded-full text-sm font-bold flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Human Review Completed
          </span>
        )}
      </header>

      {/* IF NO RESULTS YET -> SHOW UPLOAD SCREEN */}
      {!results ? (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl flex flex-col items-center mt-20">
          <h2 className="text-xl font-semibold mb-6 text-white">Upload Case Evidence</h2>
          <label className="w-full flex flex-col items-center px-4 py-16 bg-slate-950 text-slate-400 rounded-lg shadow-inner tracking-wide uppercase border-2 border-slate-700 cursor-pointer hover:border-emerald-500 transition-colors border-dashed">
            <UploadCloud className="w-12 h-12 mb-4 text-emerald-500" />
            <span className="mt-2 text-sm leading-normal">{file ? file.name : "Select a PDF file"}</span>
            <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />
          </label>
          <button onClick={handleUpload} disabled={!file || loading} className={`mt-8 w-full py-4 rounded-lg font-bold transition-all ${!file || loading ? "bg-slate-700 text-slate-500 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]"}`}>
            {loading ? "AI is Scanning Document..." : "Initialize AI Analysis"}
          </button>
          {error && <p className="text-red-400 mt-4 text-sm"><AlertTriangle className="w-4 h-4 inline mr-2" />{error}</p>}
        </div>
      ) : (

        /* IF RESULTS EXIST -> SHOW SPLIT SCREEN REVIEW DASHBOARD */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[75vh]">
          
          {/* LEFT SIDE: DOCUMENT VIEWER */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-xl">
            <div className="bg-slate-800 p-3 border-b border-slate-700 flex items-center">
              <Eye className="w-4 h-4 mr-2 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-300">Evidence Viewer: {file?.name}</h2>
            </div>
            <div className="flex-1 bg-slate-950 p-2">
              {/* This iframe securely displays the local PDF */}
              {fileUrl && <iframe src={fileUrl} className="w-full h-full rounded bg-white" />}
            </div>
          </div>

          {/* RIGHT SIDE: HUMAN REVIEW UI */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden">
            <div className="bg-slate-800 p-3 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-sm font-semibold text-slate-300 flex items-center"><FileText className="w-4 h-4 mr-2" /> Triage & Review Queue</h2>
              <span className="text-xs bg-slate-950 text-slate-400 px-2 py-1 rounded font-mono">ID: {results.database_id}</span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-900">
              <p className="text-sm text-slate-400 mb-4">Please verify the AI extracted data. Edit typos or delete false positives.</p>
              
              {editableData.map((item: any, index: number) => (
                <div key={index} className="bg-slate-950 p-3 rounded-lg border border-slate-700 flex flex-col gap-2 relative group hover:border-emerald-500 transition-colors">
                  
                  {/* Delete Button */}
                  {!isApproved && (
                    <button onClick={() => handleDelete(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">{item.type}</span>
                  
                  {/* Editable Value */}
                  <div className="flex items-center">
                    <Edit2 className="w-3 h-3 text-slate-600 mr-2" />
                    <input 
                      type="text" 
                      value={item.value} 
                      onChange={(e) => handleEditValue(index, e.target.value)}
                      disabled={isApproved}
                      className="bg-transparent border-b border-slate-700 focus:border-emerald-500 outline-none text-sm text-white w-full py-1 disabled:text-slate-400 disabled:border-transparent"
                    />
                  </div>

                  {/* Editable Context/Person */}
                  <div className="flex items-center mt-1">
                    <User className="w-3 h-3 text-slate-600 mr-2" />
                    <input 
                      type="text" 
                      value={item.associated_person} 
                      onChange={(e) => handleEditPerson(index, e.target.value)}
                      disabled={isApproved}
                      className="bg-transparent text-xs text-slate-400 outline-none w-full disabled:text-slate-500"
                      placeholder="Linked to..."
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* ACTION BUTTONS AT BOTTOM */}
            <div className="p-4 bg-slate-800 border-t border-slate-700">
              {!isApproved ? (
                <button onClick={handleApproveAll} disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex justify-center items-center">
                  {loading ? "Saving to Database..." : <><CheckCircle className="w-5 h-5 mr-2" /> Approve & Finalize Review</>}
                </button>
              ) : (
                <div className="flex gap-4">
                  <a href={`${API_URL}/api/export/${results.database_id}?format=csv`} className="flex-1 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-700 text-white rounded-lg font-bold flex justify-center items-center text-sm transition-colors">
                    <Download className="w-4 h-4 mr-2 text-emerald-400" /> Export Compliance CSV
                  </a>
                  <a href={`${API_URL}/api/export/${results.database_id}?format=json`} target="_blank" className="flex-1 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-700 text-white rounded-lg font-bold flex justify-center items-center text-sm transition-colors">
                    <Download className="w-4 h-4 mr-2 text-blue-400" /> Export JSON
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}