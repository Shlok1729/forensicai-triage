import { useState } from "react";
import axios from "axios";
import { UploadCloud, AlertTriangle } from "lucide-react";

export default function UploadZone({ API_URL, onUploadSuccess, userId }: any) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError("");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("uploader_id", userId || "anonymous"); // Include the uploader's ID or fallback

    try {
      const response = await axios.post(`${API_URL}/api/analyze-document`, formData);
      // Send the data back up to the main page to trigger the Split-Screen!
      onUploadSuccess(file, URL.createObjectURL(file), response.data, response.data.data);
    } catch (err) {
      setError("Failed to analyze document.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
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
  );
}