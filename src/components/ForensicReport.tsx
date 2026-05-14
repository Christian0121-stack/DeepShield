import React from 'react';
import { ShieldAlert, Eye, Brain, Smartphone, Lock, Layers, Download, RefreshCw, X } from 'lucide-react';
import { ForensicCanvas } from './ForensicCanvas';

interface AgentResult {
  name: string;
  icon: React.ReactNode;
  confidence: number;
  verdict: 'flagged' | 'clean' | 'pending';
  checks: { ok: boolean; text: string }[];
  result: string;
}

interface AnalysisData {
  verdict: 'SYNTHETIC' | 'AUTHENTIC';
  overallConf: number;
  summary: string;
  explanation: string;
  alert: string;
  alertClass: 'critical' | 'safe';
  agents: AgentResult[];
}

interface ForensicReportProps {
  analysisResult: AnalysisData;
  videoUrl?: string;
  mediaType: 'video' | 'audio' | 'image';
  theme: 'dark' | 'light';
  onDownload?: () => void;
  onReset?: () => void;
  showDownloadBtn?: boolean;
}

export const ForensicReport: React.FC<ForensicReportProps> = ({ 
  analysisResult, 
  videoUrl, 
  mediaType, 
  theme,
  onDownload,
  onReset,
  showDownloadBtn = false
}) => {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const isSynthetic = (analysisResult.verdict?.toUpperCase() === 'SYNTHETIC' || analysisResult.alertClass === 'critical');
  const primaryColor = isSynthetic ? '#ef4444' : '#10b981'; // Red or Green
  const softBgColor = isSynthetic ? 'rgba(239, 68, 68, 0.05)' : 'rgba(16, 185, 129, 0.05)';
  const borderColor = isSynthetic ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)';

  const iconMap: Record<string, React.ReactNode> = {
    'Eye': <Eye size={16} />,
    'Brain': <Brain size={16} />,
    'Smartphone': <Smartphone size={16} />,
    'Lock': <Lock size={16} />,
    'Layers': <Layers size={16} />
  };

  const handleDownload = async () => {
    if (onDownload) {
      setIsGenerating(true);
      try {
        await onDownload();
      } finally {
        setIsGenerating(false);
      }
    }
  };

  const timestamp = new Date().toLocaleString();
  const analysisId = `DS-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

  return (
    <div id="forensic-report-content" className={`p-10 rounded-[32px] ${theme === 'dark' ? 'bg-[#0f1117] text-white' : 'bg-white text-slate-900'} border border-white/5 flex flex-col gap-6 relative group/report`}>
      {onReset && (
        <button 
          onClick={onReset}
          className="absolute top-6 right-6 p-2 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-red-500/20 transition-all z-50 opacity-0 group-hover/report:opacity-100 no-print"
        >
          <X size={16} />
        </button>
      )}
      {/* PDF Header - Matching Image 2 */}
      <div className="text-center mb-4 flex flex-col items-center">
        <img src="/LOGO.ico" alt="Logo" className="w-12 h-12 mb-2 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
        <h1 className="text-3xl font-medium mb-1" style={{ color: primaryColor }}>DeepShield Forensic Audit Report</h1>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Generated on: {timestamp}</p>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Analysis ID: {analysisId}</p>
      </div>

      {/* Main Content Area */}
      <div data-pdf-main-container="true" className="bg-[#161a23] p-6 rounded-[40px] border border-white/5 shadow-2xl">
        <div className="relative aspect-video rounded-3xl overflow-hidden mb-6 bg-black border border-white/10">
          {videoUrl && (
            mediaType === 'video' ? (
              <video src={videoUrl} className="w-full h-full object-contain" />
            ) : (
              <img src={videoUrl} className="w-full h-full object-contain" alt="Target" />
            )
          )}
          <ForensicCanvas isScanning={false} showReveal={false} />
          <div className="absolute top-4 right-4 flex gap-2">
            <div className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest text-white shadow-xl" style={{ backgroundColor: primaryColor }}>
              {isSynthetic ? 'Flagged' : 'Verified'}
            </div>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white cursor-pointer hover:opacity-80 transition-colors" style={{ backgroundColor: primaryColor }}>
               <ShieldAlert size={16} />
            </div>
          </div>
          <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-[10px] font-bold text-white/50 uppercase tracking-widest">
            <div className="flex flex-col gap-1 w-32">
               <div className="flex justify-between"><span>Neural_Load</span><span>100%</span></div>
               <div className="h-0.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full w-full" style={{ backgroundColor: primaryColor }} /></div>
            </div>
            <div className="text-right">
              <div className="text-[8px] font-bold" style={{ color: primaryColor }}>Confidence Score</div>
              <div className="text-xl font-black" style={{ color: primaryColor }}>{analysisResult.overallConf}%</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3 mb-8">
          {analysisResult.agents.map((agent, i) => {
            const icon = typeof agent.icon === 'string' ? (iconMap[agent.icon] || <ShieldAlert size={16} />) : agent.icon;
            const isFlagged = agent.verdict === 'flagged';
            const agentColorClass = isFlagged ? 'text-red-500' : 'text-emerald-500';
            const agentBgClass = isFlagged ? 'bg-red-600/20' : 'bg-emerald-600/20';
            const agentIndicatorClass = isFlagged ? 'bg-red-600' : 'bg-emerald-600';
            
            return (
              <div key={i} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center">
                 <div className={`w-10 h-10 rounded-xl ${agentBgClass} ${agentColorClass} flex items-center justify-center mb-2`}>
                   {icon}
                 </div>
                 <div className={`${agentIndicatorClass} text-[8px] font-black px-2 py-0.5 rounded-full text-white mb-2 uppercase tracking-tighter`}>
                   {agent.verdict}
                 </div>
                 <div className="text-[8px] font-black uppercase text-slate-400 leading-tight border-t border-white/5 pt-1 w-full truncate">{agent.name}</div>
              </div>
            );
          })}
        </div>

        <div className="p-8 rounded-[36px] relative overflow-hidden" style={{ backgroundColor: softBgColor, border: `1px solid ${borderColor}` }}>
          {showDownloadBtn && onDownload && (
            <button 
              onClick={handleDownload}
              disabled={isGenerating}
              className={`absolute right-8 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full text-white flex items-center justify-center hover:opacity-80 hover:scale-110 active:scale-95 transition-all z-20 shadow-xl border-4 border-white/10 ${isGenerating ? 'opacity-70 cursor-wait' : ''}`}
              style={{ backgroundColor: primaryColor }}
              title="Download Forensic Report"
            >
              {isGenerating ? <RefreshCw className="animate-spin" size={24} /> : <Download size={24} />}
            </button>
          )}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: primaryColor }}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: primaryColor }}>Gemini Neural Orchestrator</h4>
              <p className="text-2xl font-black uppercase tracking-tighter text-white leading-none">{analysisResult.alert}</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed italic border-l-2 pl-4 pr-4 mb-4" style={{ borderLeftColor: primaryColor }}>
            "{analysisResult.summary}"
          </p>
          <div className="mt-4 pt-4 border-t border-white/10" data-pdf-visible="true" style={{ display: 'block', opacity: 1, visibility: 'visible' }}>
            <h5 className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: primaryColor }}>Detailed Forensic Explanation:</h5>
            <p className={`text-[12px] ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'} font-medium leading-relaxed pb-2`}>
              {analysisResult.explanation || analysisResult.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Footer - Matching Image 2 */}
      <div className="text-center mt-4">
        <p className="text-[8px] text-slate-600 uppercase tracking-widest font-bold font-mono">
          Confidential - The Moon Project Forensic Node - Authenticity Verified
        </p>
      </div>
    </div>
  );
};
