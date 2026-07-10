import { useState } from "react";
import axios from "axios";
import { FileText, CheckCircle, Download, Trash2, Edit2, User, Eye } from "lucide-react";

export default function ReviewWorkspace({ file, fileUrl, results, initialData, API_URL, onApproved }: any) {
  const [editableData, setEditableData] = useState<any[]>(initialData);
  const [isApproved, setIsApproved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEdit = (index: number, field: string, value: string) => {
    const newData = [...editableData];
    newData[index][field] = value;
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
      await axios.post(`${API_URL}/api/update-document/${results.database_id}`, { data: editableData });
      setIsApproved(true);
      onApproved(); // Tells the header to show the Green Checkmark
    } catch (err) {
      console.error("Error saving edits", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[75vh]">
      {/* LEFT SIDE: DOCUMENT VIEWER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-xl">
        <div className="bg-slate-800 p-3 border-b border-slate-700 flex items-center">
          <Eye className="w-4 h-4 mr-2 text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-300">Evidence Viewer: {file.name}</h2>
        </div>
        <div className="flex-1 bg-slate-950 p-2">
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
              {!isApproved && (
                <button onClick={() => handleDelete(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">{item.type}</span>
              <div className="flex items-center">
                <Edit2 className="w-3 h-3 text-slate-600 mr-2" />
                <input type="text" value={item.value} onChange={(e) => handleEdit(index, 'value', e.target.value)} disabled={isApproved} className="bg-transparent border-b border-slate-700 focus:border-emerald-500 outline-none text-sm text-white w-full py-1 disabled:text-slate-400 disabled:border-transparent" />
              </div>
              <div className="flex items-center mt-1">
                <User className="w-3 h-3 text-slate-600 mr-2" />
                <input type="text" value={item.associated_person} onChange={(e) => handleEdit(index, 'associated_person', e.target.value)} disabled={isApproved} className="bg-transparent text-xs text-slate-400 outline-none w-full disabled:text-slate-500" />
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-slate-800 border-t border-slate-700">
          {!isApproved ? (
            <button onClick={handleApproveAll} disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex justify-center items-center">
              {loading ? "Saving to Database..." : <><CheckCircle className="w-5 h-5 mr-2" /> Approve & Finalize Review</>}
            </button>
          ) : (
            <div className="flex gap-4">
              <a href={`${API_URL}/api/export/${results.database_id}?format=csv`} className="flex-1 py-3 bg-slate-950 border border-slate-700 text-white rounded-lg font-bold flex justify-center items-center text-sm">
                <Download className="w-4 h-4 mr-2 text-emerald-400" /> Export CSV
              </a>
              <a href={`${API_URL}/api/export/${results.database_id}?format=json`} target="_blank" className="flex-1 py-3 bg-slate-950 border border-slate-700 text-white rounded-lg font-bold flex justify-center items-center text-sm">
                <Download className="w-4 h-4 mr-2 text-blue-400" /> Export JSON
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}