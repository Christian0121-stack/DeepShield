import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface ForensicCanvasProps {
  isScanning: boolean;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  showReveal?: boolean;
}

export const ForensicCanvas: React.FC<ForensicCanvasProps> = ({ isScanning, videoRef, showReveal }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isScanning) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isScanning) {
        // Draw Grid
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.1)';
        ctx.lineWidth = 1;
        const spacing = 40;
        
        for (let x = 0; x < canvas.width; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += spacing) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        // Laser Scan Line
        const scanY = (frame * 2) % canvas.height;
        const gradient = ctx.createLinearGradient(0, scanY - 50, 0, scanY);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0.5)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, scanY - 50, canvas.width, 50);

        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(canvas.width, scanY);
        ctx.stroke();

        // Background Occlusion Zones
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.3)'; // Greenish for environment
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        // Top-left bg zone
        ctx.strokeRect(20, 20, 150, 100);
        // Bottom-right bg zone
        ctx.strokeRect(canvas.width - 170, canvas.height - 120, 150, 100);
        
        // Text labels for scanner
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.8)';
        ctx.font = '8px monospace';
        ctx.fillText(`BG_DEPTH_MAP: OK`, 25, 30);
        ctx.fillText(`ENVIRONMENT_SYNC: 99.2%`, canvas.width - 165, canvas.height - 110);

        // Random "Detection" boxes
        if (frame % 30 < 10) {
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.6)';
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(100 + Math.sin(frame / 50) * 50, 100 + Math.cos(frame / 50) * 50, 120, 120);
          ctx.setLineDash([]);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [isScanning]);

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && canvasRef.current.parentElement) {
        canvasRef.current.width = canvasRef.current.parentElement.clientWidth;
        canvasRef.current.height = canvasRef.current.parentElement.clientHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      <canvas ref={canvasRef} className="absolute inset-0 z-10" />
      
      {/* Scrolling Text Streams */}
      {isScanning && (
        <>
          <div className="absolute left-4 top-0 bottom-0 w-24 flex flex-col font-mono text-[8px] text-blue-500/40 z-20 overflow-hidden select-none">
            <div className="animate-scroll-text">
              {Array(40).fill(0).map((_, i) => (
                <div key={i} className="mb-2 uppercase">
                  RAW_DATA_STREAM_{i.toString(16).padStart(4, '0')}<br />
                  0x{Math.random().toString(16).slice(2, 10)}<br />
                  FRAME_{1024 + i * 16}
                </div>
              ))}
            </div>
          </div>
          <div className="absolute right-4 top-0 bottom-0 w-24 flex flex-col font-mono text-[8px] text-blue-500/40 z-20 overflow-hidden text-right select-none">
            <div className="animate-scroll-text" style={{ animationDirection: 'reverse' }}>
              {Array(40).fill(0).map((_, i) => (
                <div key={i} className="mb-2 uppercase text-yellow-500/30">
                  METADATA_EXT_{i.toString(16).padStart(4, '0')}<br />
                  VEC_{Math.random().toFixed(4)}<br />
                  HASH_{Math.random().toString(36).slice(2, 8)}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Reveal Overlay - Wireframe / Glitch */}
      {showReveal && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-30 transition-all p-8 flex flex-col justify-between"
          style={{
            background: 'rgba(37, 99, 235, 0.05)',
            backdropFilter: 'hue-rotate(180deg) brightness(1.5) contrast(1.2)',
          }}
        >
           {/* Glitch Overlay Effect */}
           <div className="absolute inset-0 z-0 bg-[radial-gradient(circle,rgba(37,99,235,0.1)_1px,transparent_1px)] bg-[length:10px_10px]" />
           
           <div className="flex justify-between items-start relative z-10">
              <div className="bg-blue-600 text-[10px] font-black px-2 py-1 uppercase tracking-widest animate-pulse">
                Wireframe Analysis Core
              </div>
              <div className="font-mono text-[10px] text-blue-500 animate-pulse text-right">
                GEOM_VEC: [4.881, 0.22, 1.054]<br />
                RECON_LEVEL: 0xA42
              </div>
           </div>

           <div className="flex-1 relative">
              {/* Complex Wireframe Grid Overlay */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,1)]" />
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,1)]" />
              
              {/* Fake "Tracking Points" */}
              {[...Array(8)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-2 h-2 border border-blue-400 bg-blue-500/20"
                  style={{
                    left: `${20 + (i * 15) % 60}%`,
                    top: `${30 + (i * 12) % 40}%`,
                    animation: `pulse 1s infinite ${i * 0.2}s`
                  }}
                />
              ))}

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-blue-500 font-black uppercase tracking-[1.5em] text-lg animate-pulse text-glow-blue opacity-80 mix-blend-screen">
                  Revealing Synthetic Skeleton
                </div>
              </div>
           </div>

           <div className="flex justify-between items-end relative z-10">
              <div className="text-[10px] font-mono text-blue-500/60 max-w-[200px]">
                CALC_LOAD_DISTRIBUTION: 99.4%<br />
                INTERPOLATION_ERROR_DETECTED
              </div>
              <div className="text-blue-600 font-black text-xl italic tracking-tighter">
                DEEP_SCAN_ALPHA
              </div>
           </div>
        </motion.div>
      )}
    </div>
  );
};
