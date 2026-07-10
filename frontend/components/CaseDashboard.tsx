import { useState, useEffect } from "react";
import axios from "axios";
import { FileText, Clock, CheckCircle, Search, ArrowRight } from "lucide-react";

export default function CaseDashboard({ API_URL, onOpenDocument, userId }: any) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      
      const response = await axios.get(`${API_URL}/api/documents?uploader_id=${userId}`); 
      setDocuments(response.data.data);
    } catch (error) {
      console.error("Error fetching documents", error);
    } finally {
      setLoading(false);
    }
  };
  const handleReviewClick = async (doc: any) => {
    try {
      // Fetch the historical AI data for this document
      const response = await axios.get(`${API_URL}/api/document/${doc.id}`);
      
      // Send it up to the main page to open the split-screen!
      onOpenDocument(doc, response.data.data);
    } catch (error) {
      console.error("Error opening document", error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center">
          <FileText className="w-5 h-5 mr-2 text-emerald-500" /> Case Evidence Database
        </h2>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input type="text" placeholder="Search files..." className="bg-slate-950 border border-slate-700 text-sm text-white rounded-lg pl-9 pr-4 py-2 focus:border-emerald-500 outline-none" />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-500">Loading case files...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="text-xs uppercase bg-slate-950 text-slate-500 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Filename</th>
                <th className="px-4 py-3">Upload Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">PII Found</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-4 font-medium text-slate-200">{doc.filename}</td>
                  <td className="px-4 py-4">{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    {doc.review_status === "Pending" ? (
                      <span className="flex items-center text-orange-400 bg-orange-400/10 px-2 py-1 rounded w-fit"><Clock className="w-3 h-3 mr-1" /> Pending Review</span>
                    ) : (
                      <span className="flex items-center text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded w-fit"><CheckCircle className="w-3 h-3 mr-1" /> Completed</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className="bg-slate-950 px-2 py-1 rounded font-bold text-slate-300">{doc.pii_count}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button onClick={() => handleReviewClick(doc)} className="text-emerald-500 hover:text-emerald-400 font-semibold flex items-center justify-end w-full">
                      Review <ArrowRight className="w-4 h-4 ml-1" />
                    </button>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-600 italic">No evidence files uploaded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}