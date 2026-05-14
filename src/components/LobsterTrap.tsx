import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, Activity, Lock, Eye, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LobsterTrapProps {
  isScanning: boolean;
  onViolation?: (msg: string) => void;
}

interface PolicyRule {
  id: string;
  name: string;
  status: 'CHECKING' | 'PASS' | 'BLOCK' | 'IDLE';
  description: string;
}

export const LobsterTrap: React.FC<LobsterTrapProps> = ({ isScanning, onViolation }) => {
  const [activeRules, setActiveRules] = useState<PolicyRule[]>([
    { id: 'DP1', name: 'Prompt Injection DPI', status: 'IDLE', description: 'Detecting adversarial pattern shifts' },
    { id: 'DP2', name: 'Exfiltration Guard', status: 'IDLE', description: 'Monitoring for unintended data leakage' },
    { id: 'DP3', name: 'PII Scrubbing', status: 'IDLE', description: 'Redacting sensitive identifiers in forensics' },
    { id: 'DP4', name: 'Agent Intent Sync', status: 'IDLE', description: 'Verifying declared-vs-detected intent' },
  ]);

  useEffect(() => {
    if (!isScanning) {
      setActiveRules(prev => prev.map(r => ({ ...r, status: 'IDLE' })));
      return;
    }

    const interval = setInterval(() => {
      setActiveRules(prev => {
        const next = [...prev];
        const randomIndex = Math.floor(Math.random() * next.length);
        const currentRule = next[randomIndex];

        if (currentRule.status === 'IDLE' || currentRule.status === 'PASS') {
          next[randomIndex].status = 'CHECKING';
          setTimeout(() => {
            setActiveRules(p => {
              const n = [...p];
              // 5% chance of a mock violation for demo purposes
              const isViolated = Math.random() < 0.05;
              n[randomIndex].status = isViolated ? 'BLOCK' : 'PASS';
              if (isViolated && onViolation) {
                onViolation(`Intercepted ${n[randomIndex].name} at Layer 7`);
              }
              return n;
            });
          }, 1500);
        }
        return next;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isScanning, onViolation]);

  return (
    <div className="w-full h-full matte-glass rounded-3xl border border-white/5 overflow-hidden flex flex-col p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
            <Lock size={16} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-white">VEEA LOBSTER TRAP</h4>
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">Enterprise Trust Layer</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-tighter ${isScanning ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-slate-500'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isScanning ? 'bg-blue-500 animate-pulse' : 'bg-slate-700'}`} />
          {isScanning ? 'Agent Active' : 'Relay Standby'}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {activeRules.map((rule) => (
          <div 
            key={rule.id}
            className={`p-3 rounded-xl border transition-all duration-300 ${
              rule.status === 'CHECKING' ? 'border-blue-500/30 bg-blue-500/5' :
              rule.status === 'PASS' ? 'border-emerald-500/20 bg-emerald-500/5' :
              rule.status === 'BLOCK' ? 'border-red-500/30 bg-red-500/10' :
              'border-white/5 bg-transparent'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[10px] font-black uppercase tracking-widest ${
                rule.status === 'CHECKING' ? 'text-blue-400' :
                rule.status === 'PASS' ? 'text-emerald-400' :
                rule.status === 'BLOCK' ? 'text-red-400' :
                'text-slate-500'
              }`}>
                {rule.name}
              </span>
              {rule.status === 'CHECKING' && <Activity size={12} className="text-blue-400 animate-pulse" />}
              {rule.status === 'PASS' && <ShieldCheck size={12} className="text-emerald-400" />}
              {rule.status === 'BLOCK' && <ShieldAlert size={12} className="text-red-400" />}
            </div>
            <p className="text-[9px] text-slate-500 font-medium leading-tight">
              {rule.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-blue-500" />
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">VEEA-SEC-98FD</span>
        </div>
        <div className="text-[9px] font-bold text-blue-500 flex items-center gap-1">
          POLICY: DPI-L7 <ShieldCheck size={10} />
        </div>
      </div>
    </div>
  );
};
