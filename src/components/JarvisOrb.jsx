import React, { useEffect, useRef } from 'react';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';

export default function JarvisOrb({ statusText, isListening, isSpeaking, isSleeping }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let particles = [];
    const particleCount = 130;
    const baseRadius = 85;

    // Initialize particles for neural brain orb
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      particles.push({
        x: 0,
        y: 0,
        z: 0,
        baseTheta: theta,
        basePhi: phi,
        size: Math.random() * 2.4 + 1.0,
        speed: Math.random() * 0.02 + 0.005,
      });
    }

    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Audio reactive amplitude
      const audioVol = voiceEngine.getAudioFrequencyData(); // 0 to 100
      const volFactor = 1 + (audioVol / 100) * 0.8;

      angle += 0.015;

      // Brain Neural Color scheme based on state
      let orbColor = 'rgba(139, 92, 246, '; // Synaptic Violet active
      let glowColor = '#8b5cf6';
      if (isSpeaking) {
        orbColor = 'rgba(236, 72, 153, '; // Neural Pink talking
        glowColor = '#ec4899';
      } else if (isSleeping) {
        orbColor = 'rgba(100, 116, 139, '; // Slate sleeping
        glowColor = '#64748b';
      }

      // Outer Glow Aura for Light Theme
      const outerGlow = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.3, centerX, centerY, baseRadius * 1.8 * volFactor);
      outerGlow.addColorStop(0, orbColor + '0.25)');
      outerGlow.addColorStop(0.5, orbColor + '0.08)');
      outerGlow.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.8 * volFactor, 0, Math.PI * 2);
      ctx.fill();

      // Inner Neural Core Ring
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 12;
      ctx.shadowColor = glowColor;

      ctx.beginPath();
      ctx.arc(centerX, centerY, (baseRadius * 0.55) * volFactor, 0, Math.PI * 2);
      ctx.stroke();

      // Holographic Synaptic Rings
      for (let r = 1; r <= 3; r++) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle * (r % 2 === 0 ? 1 : -1) * 0.8 * r);
        ctx.scale(1, 0.45 + (r * 0.15));

        ctx.strokeStyle = orbColor + (0.6 - r * 0.12) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius * (0.8 + r * 0.25) * volFactor, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
      }

      // Render Synaptic Nodes (Particles)
      particles.forEach((p, idx) => {
        const r = baseRadius * volFactor * (1 + 0.1 * Math.sin(angle * 3 + idx));
        const theta = p.baseTheta + angle * p.speed;
        const phi = p.basePhi;

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        // 3D Projection
        const scale = 250 / (250 + z);
        const projX = centerX + x * scale;
        const projY = centerY + y * scale;
        const alpha = Math.max(0.3, (z + baseRadius) / (2 * baseRadius));

        ctx.fillStyle = orbColor + alpha + ')';
        ctx.beginPath();
        ctx.arc(projX, projY, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isListening, isSpeaking, isSleeping]);

  return (
    <div className="flex flex-col items-center justify-center p-3">
      <div className="relative w-64 h-64 flex items-center justify-center">
        <canvas ref={canvasRef} width={260} height={260} className="rounded-full cursor-pointer" />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-semibold text-sm tracking-widest text-violet-700 font-sans">
            JARVIS
          </span>
          <span className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-wider">
            {isSleeping ? 'SLEEP MODE' : isSpeaking ? 'SPEAKING...' : isListening ? 'NEURAL LISTENING' : 'ONLINE'}
          </span>
        </div>
      </div>
      <div className="mt-2 text-center max-w-sm">
        <p className="text-xs font-semibold text-slate-700 bg-white/90 px-4 py-1.5 rounded-full border border-violet-200 shadow-sm">
          {statusText || 'Wake word: "Jarvis" | Sleep: "Okay, thanks"'}
        </p>
      </div>
    </div>
  );
}
