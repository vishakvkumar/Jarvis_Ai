import React, { useState, useEffect } from 'react';
import { Cpu, HardDrive, Battery, Wifi, Activity, Zap } from 'lucide-react';

export default function SystemMonitor() {
  const [cpuLoad, setCpuLoad] = useState(38);
  const [ramUsed, setRamUsed] = useState(7.2);
  const totalRam = 16.0;
  const [diskUsed, setDiskUsed] = useState(312);
  const totalDisk = 512;
  const [batteryLevel, setBatteryLevel] = useState(92);
  const [isCharging, setIsCharging] = useState(true);
  const [networkPing, setNetworkPing] = useState(18);
  const [downloadSpeed, setDownloadSpeed] = useState(48.5);

  const [sparkline, setSparkline] = useState([35, 42, 38, 45, 40, 52, 48, 38]);

  useEffect(() => {
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        setBatteryLevel(Math.round(battery.level * 100));
        setIsCharging(battery.charging);

        battery.onlevelchange = () => setBatteryLevel(Math.round(battery.level * 100));
        battery.onchargingchange = () => setIsCharging(battery.charging);
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const newCpu = Math.floor(Math.random() * 35 + 25);
      setCpuLoad(newCpu);
      const newRam = (Math.random() * 0.8 + 6.8).toFixed(1);
      setRamUsed(parseFloat(newRam));
      const newPing = Math.floor(Math.random() * 12 + 14);
      setNetworkPing(newPing);
      const newSpeed = (Math.random() * 15 + 40).toFixed(1);
      setDownloadSpeed(parseFloat(newSpeed));

      setSparkline(prev => [...prev.slice(1), newCpu]);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const ramPercent = Math.round((ramUsed / totalRam) * 100);
  const diskPercent = Math.round((diskUsed / totalDisk) * 100);

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-violet-600 animate-pulse" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            NEURAL TELEMETRY
          </h2>
        </div>
        <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> ONLINE
        </span>
      </div>

      {/* Grid of Monitors */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* CPU Monitor */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="flex items-center gap-1 font-semibold"><Cpu className="w-3.5 h-3.5 text-violet-600" /> CPU</span>
            <span className="font-bold text-violet-700">{cpuLoad}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div className="bg-violet-600 h-full transition-all duration-500 shadow-sm shadow-violet-300" style={{ width: `${cpuLoad}%` }}></div>
          </div>
          <div className="flex items-end gap-1 h-6 mt-2 pt-1 border-t border-slate-200">
            {sparkline.map((val, idx) => (
              <div
                key={idx}
                className="flex-1 bg-violet-400/50 rounded-t transition-all duration-300"
                style={{ height: `${(val / 100) * 100}%` }}
              ></div>
            ))}
          </div>
        </div>

        {/* RAM Monitor */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="flex items-center gap-1 font-semibold"><Zap className="w-3.5 h-3.5 text-pink-600" /> RAM</span>
            <span className="font-bold text-pink-700">{ramPercent}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div className="bg-pink-500 h-full transition-all duration-500 shadow-sm shadow-pink-300" style={{ width: `${ramPercent}%` }}></div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Used: {ramUsed} GB</span>
            <span>Total: {totalRam} GB</span>
          </div>
        </div>

        {/* Disk Monitor */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="flex items-center gap-1 font-semibold"><HardDrive className="w-3.5 h-3.5 text-sky-600" /> DISK</span>
            <span className="font-bold text-sky-700">{diskPercent}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div className="bg-sky-500 h-full transition-all duration-500" style={{ width: `${diskPercent}%` }}></div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Used: {diskUsed} GB</span>
            <span>Free: {totalDisk - diskUsed} GB</span>
          </div>
        </div>

        {/* Battery Monitor */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="flex items-center gap-1 font-semibold"><Battery className="w-3.5 h-3.5 text-emerald-600" /> BATTERY</span>
            <span className="font-bold text-emerald-700">{batteryLevel}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${batteryLevel}%` }}></div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex justify-between font-mono">
            <span>Status: {isCharging ? '⚡ Charging' : 'Discharging'}</span>
          </div>
        </div>

        {/* Network Monitor */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80 col-span-2 sm:col-span-2">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
            <span className="flex items-center gap-1 font-semibold"><Wifi className="w-3.5 h-3.5 text-violet-600" /> NETWORK SPEED</span>
            <span className="font-bold text-violet-700">{downloadSpeed} Mbps</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-200 font-mono">
            <div>Latency Ping: <span className="text-violet-700 font-bold">{networkPing} ms</span></div>
            <div>Upload Speed: <span className="text-violet-700 font-bold">12.4 Mbps</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
