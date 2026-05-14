import React, { useEffect, useState } from 'react';
import { History, Shield, CheckCircle2, AlertTriangle, User, Download, RefreshCw, Trash2 } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import toast from 'react-hot-toast';

// --- Supabase Client ---
const rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://qpxjqirtzowxwvpmjbuc.supabase.co';
const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweGpxaXJ0em93eHd2cG1qYnVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1NTgyMTUsImV4cCI6MjA5NDEzNDIxNX0.Va0-feMZmRs4DGYXeTLNukNxWbmzeVSojCXOGs61Kk8';
const supabase = createClient(supabaseUrl, supabaseKey);

interface AuditLog {
  log_id: number;
  created_at: string;
  filename: string;
  verdict: 'AUTHENTIC' | 'SYNTHETIC';
  confidence: number;
  analysis_result: any;
  media_type: string;
  thumbnail?: string;
}

interface AuditTrailProps {
  userId?: string | number;
  onDownloadPDF: (log: AuditLog) => Promise<void>;
}

export const AuditTrail: React.FC<AuditTrailProps> = ({ userId, onDownloadPDF }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [stats, setStats] = useState({ total: 0, authentic: 0, synthetic: 0 });

  useEffect(() => {
    if (userId) {
      fetchLogs();
    }
  }, [userId]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('AuditLogs')
        .select('*')
        .eq('userid', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn("Table AuditLogs might not exist yet. Please create it.");
        throw error;
      }
      
      const logData = data || [];
      setLogs(logData);
      
      const authentic = logData.filter(l => l.verdict === 'AUTHENTIC').length;
      const synthetic = logData.filter(l => l.verdict === 'SYNTHETIC').length;
      
      setStats({
        total: logData.length,
        authentic,
        synthetic
      });
    } catch (err: any) {
      console.error("Error fetching logs:", err);
      toast.error("Failed to load audit history. Ensure 'AuditLogs' table is created.");
    } finally {
      setLoading(false);
    }
  };

  const deleteLog = async (id: number) => {
    if (!confirm("Are you sure you want to delete this log?")) return;
    try {
      const { error } = await supabase
        .from('AuditLogs')
        .delete()
        .eq('log_id', id);

      if (error) throw error;
      toast.success("Log cleared.");
      fetchLogs();
    } catch (err) {
      toast.error("Delete failed.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2 uppercase tracking-tight">Audit History</h2>
          <p className="text-slate-400 text-sm font-medium">Review your forensic scan history and download previous reports.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={fetchLogs}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center gap-2"
          >
             {loading ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
             Sync Node
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'My Total Scans', value: stats.total, icon: <History className="text-blue-500" /> },
          { label: 'Validated Real', value: stats.authentic, icon: <CheckCircle2 className="text-emerald-500" /> },
          { label: 'Synthetic Threats', value: stats.synthetic, icon: <Shield className="text-red-500" /> }
        ].map((stat, i) => (
          <div key={i} className="matte-glass p-6 rounded-2xl flex items-center justify-between border border-white/5">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <h4 className="text-2xl font-black">{stat.value}</h4>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="matte-glass rounded-3xl overflow-hidden min-h-[400px] border border-white/10 shadow-2xl">
        {loading ? (
          <div className="h-[400px] flex flex-col items-center justify-center gap-4 text-slate-500">
             <RefreshCw className="animate-spin text-blue-500" size={32} />
             <span className="text-xs font-bold uppercase tracking-widest">Accessing Audit Vault...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="h-[400px] flex flex-col items-center justify-center gap-4 text-slate-500 opacity-30">
             <History size={48} />
             <span className="text-xs font-bold uppercase tracking-widest">No forensic records found for this operator.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <th className="px-6 py-4">Preview</th>
                  <th className="px-6 py-4">Scan ID</th>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Target Resource</th>
                  <th className="px-6 py-4">Verdict</th>
                  <th className="px-6 py-4">Confidence</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {logs.map((log) => (
                  <tr key={log.log_id} className="border-b border-white/5 transition-colors hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      {log.thumbnail ? (
                        <div className="w-16 h-9 rounded-lg overflow-hidden border border-white/10 bg-black">
                           <img src={log.thumbnail} className="w-full h-full object-cover" alt="Thumbnail" />
                        </div>
                      ) : (
                        <div className="w-16 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[8px] font-mono text-slate-600">
                           NO_IMG
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px] text-blue-400">DS-LOG-{log.log_id}</td>
                    <td className="px-6 py-4 text-slate-400 text-xs font-medium">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-300 max-w-xs truncate font-bold">{log.filename}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                        log.verdict === 'AUTHENTIC' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                        {log.verdict === 'AUTHENTIC' ? <CheckCircle2 size={10} /> : <AlertTriangle size={10} />}
                        {log.verdict}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-xs text-blue-500">{log.confidence}%</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={async () => {
                            setDownloadingId(log.log_id);
                            try {
                              await onDownloadPDF(log);
                            } finally {
                              setDownloadingId(null);
                            }
                          }}
                          disabled={downloadingId !== null}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white rounded-lg transition-all text-[10px] font-bold uppercase tracking-widest disabled:opacity-50"
                        >
                          {downloadingId === log.log_id ? <RefreshCw size={12} className="animate-spin" /> : <Download size={12} />}
                          Report
                        </button>
                        <button 
                          onClick={() => deleteLog(log.log_id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
