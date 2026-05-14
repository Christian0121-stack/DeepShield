import React, { useEffect, useRef, useState } from 'react';

interface TerminalProps {
  logs: string[];
}

export const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(document.documentElement.getAttribute('data-theme') || 'dark');

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full matte-glass rounded-2xl overflow-hidden font-mono text-[11px]">
      <div className="card-subtle px-4 py-2 flex items-center justify-between border-b">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
          <span className="ml-2 text-slate-500 font-bold uppercase tracking-wider text-[9px]">Live Agent Logs</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-blue-500 uppercase tracking-tighter text-[9px] font-bold">Real-time</span>
        </div>
      </div>
      <div 
        ref={scrollRef}
        className={`flex-1 p-4 overflow-y-auto space-y-1.5 ${theme === 'dark' ? 'bg-black/40' : 'bg-slate-50'} custom-scrollbar shadow-inner`}
      >
        {logs.length === 0 ? (
          <div className={`${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'} italic`}>System standby. Waiting for stream...</div>
        ) : (
          logs.map((log, i) => {
            const isError = log.includes('[BLOCK]') || log.includes('Violation');
            const isAgent = log.includes('Agent');
            const isOrchestrator = log.includes('[Orchestrator]');
            
            let textColor = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
            if (isError) textColor = 'text-red-500';
            else if (isAgent) textColor = theme === 'dark' ? 'text-blue-300' : 'text-blue-600';
            else if (isOrchestrator) textColor = theme === 'dark' ? 'text-yellow-400' : 'text-amber-600';

            return (
              <div key={i} className={`flex gap-3 ${textColor}`}>
                <span className={`${theme === 'dark' ? 'text-white/20' : 'text-black/20'} select-none`}>{(i + 1).toString().padStart(3, '0')}</span>
                <span className="break-all">{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
