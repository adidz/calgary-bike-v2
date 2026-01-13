
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import { getBikeRecommendations } from './services/geminiService';
import { HazardReport } from './types';

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [isTracking, setIsTracking] = useState(false);
  const [totalKm, setTotalKm] = useState(0);
  const [duration, setDuration] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [endLoc, setEndLoc] = useState('');
  const [showTransit, setShowTransit] = useState(false);
  const [lastPos, setLastPos] = useState<{lat: number, lng: number} | null>(null);
  
  const timerRef = useRef<number | null>(null);
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (isTracking) {
      timerRef.current = window.setInterval(() => {
        setDuration(prev => prev + 1);
        // Simulate small velocity fluctuations if moving
        setVelocity(Math.random() * 2 + 18.5);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setVelocity(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isTracking]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleRide = () => {
    if (isTracking) {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
      setIsTracking(false);
    } else {
      setIsTracking(true);
      watchId.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          if (lastPos) {
            const dist = calculateDistance(lastPos.lat, lastPos.lng, latitude, longitude);
            setTotalKm(prev => prev + dist);
          }
          setLastPos({ lat: latitude, lng: longitude });
        },
        null,
        { enableHighAccuracy: true }
      );
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="bg-[#0A0A0A] min-h-screen text-white font-sans selection:bg-[#FF6B35]">
        
        {/* Header Section */}
        <header className="px-6 pt-10 pb-6 flex justify-between items-center border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white p-1 overflow-hidden">
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="Avatar" className="w-full h-full grayscale" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Good Morning,</span>
              <h1 className="text-xl font-black uppercase tracking-tighter">Alex Rivera</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-[#FF6B35]"><i className="fas fa-sun text-sm"></i></button>
            <button className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-[#FF6B35]"><i className="fas fa-rss text-sm"></i></button>
          </div>
        </header>

        {/* Status Bar */}
        <div className="bg-[#FF6B35] px-6 py-1.5 flex justify-between items-center">
          <span className="text-[10px] font-black uppercase tracking-widest text-black flex items-center gap-2">
            <span className="w-2 h-2 bg-black rounded-full animate-pulse"></span> Ready to Ride
          </span>
          <span className="text-[10px] font-black uppercase tracking-widest text-black">Live Session</span>
        </div>

        {/* Velocity Display */}
        <section className="px-6 py-10 flex flex-col items-center">
          <div className="w-full flex justify-between items-end mb-4">
             <div className="flex flex-col">
               <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2">
                 <i className="fas fa-gauge-high"></i> Real-time Velocity
               </span>
               <div className="flex items-baseline gap-2 mt-2">
                 <span className="text-8xl font-black tracking-tighter tabular-nums">{velocity.toFixed(1)}</span>
                 <span className="text-[#FF6B35] font-black text-xl italic uppercase">km/h</span>
               </div>
             </div>
             {/* Velocity Bars Visualizer */}
             <div className="flex items-end gap-1 pb-4">
               {[0.4, 0.7, 1, 0.8, 0.5].map((h, i) => (
                 <div key={i} className="w-2 bg-[#FF6B35]" style={{ height: `${h * 40}px`, opacity: isTracking ? 1 : 0.2 }}></div>
               ))}
             </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-2 border-t border-b border-white/10">
          <div className="p-6 border-r border-white/10">
             <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2">
               <i className="fas fa-shuffle"></i> Total Distance
             </span>
             <div className="flex items-baseline gap-2 mt-4">
               <span className="text-3xl font-black tabular-nums">{totalKm.toFixed(2)}</span>
               <span className="text-[#FF6B35] font-black text-xs uppercase">km</span>
             </div>
             <div className="mt-4 w-full h-1 bg-white/10 overflow-hidden">
               <div className="h-full bg-[#FF6B35]" style={{ width: `${Math.min(100, (totalKm / 10) * 100)}%` }}></div>
             </div>
          </div>
          <div className="p-6">
             <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2">
               <i className="fas fa-clock"></i> Duration
             </span>
             <div className="flex items-baseline gap-2 mt-4">
               <span className="text-3xl font-black tabular-nums">{formatTime(duration)}</span>
             </div>
             <div className="mt-4 w-full h-1 bg-white/10 overflow-hidden">
               <div className="h-full bg-[#FF6B35]" style={{ width: `${(duration % 60) * 1.6}%` }}></div>
             </div>
          </div>
          <div className="p-6 border-t border-r border-white/10">
             <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2">
               <i className="fas fa-bolt"></i> Avg Speed
             </span>
             <div className="flex items-baseline gap-2 mt-2">
               <span className="text-2xl font-black tabular-nums">{(isTracking ? 19.2 : 0).toFixed(1)}</span>
               <span className="text-[#FF6B35] font-black text-xs uppercase">km/h</span>
             </div>
          </div>
          <div className="p-6 border-t border-white/10 relative">
             <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2">
               Calories <i className="fas fa-fire text-[#FF6B35]"></i>
             </span>
             <div className="flex items-baseline gap-2 mt-2">
               <span className="text-2xl font-black tabular-nums">{Math.floor(totalKm * 30)}</span>
               <span className="text-white font-black text-xs uppercase">kcal</span>
             </div>
             <div className="absolute left-0 top-1/4 bottom-1/4 w-[1px] bg-white/10"></div>
          </div>
        </section>

        {/* Map Section */}
        <section className="px-6 py-8">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-white/60 flex items-center gap-2">
                <i className="fas fa-location-dot text-[#FF6B35]"></i> Current Location
              </h3>
              <button className="text-[10px] font-black uppercase tracking-widest text-[#FF6B35] px-3 py-1 border border-[#FF6B35]/30 rounded-md">
                Route Planning
              </button>
           </div>
           
           <div className="relative h-48 rounded-2xl overflow-hidden border border-white/10">
              <img src="https://maps.gstatic.com/tactile/pane/default_geocode-2x.png" className="w-full h-full object-cover grayscale opacity-40 contrast-125" alt="map" />
              
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                 <div className="bg-[#FF6B35] text-black text-[8px] font-black uppercase px-2 py-0.5 rounded-sm">GPS_STATUS: ACTIVE</div>
                 <div className="bg-black/80 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-sm border border-white/20">Transit Overlay: {showTransit ? 'ON' : 'OFF'}</div>
              </div>

              <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-white/40 font-black uppercase tracking-tighter text-2xl rotate-[-15deg]">Calgary, AB</span>
              </div>

              <div className="absolute bottom-3 right-3 flex gap-2">
                 <button className="w-8 h-8 bg-black border border-white/20 rounded-md flex items-center justify-center"><i className="fas fa-crosshairs text-white text-xs"></i></button>
                 <button onClick={() => setShowTransit(!showTransit)} className="w-8 h-8 bg-black border border-white/20 rounded-md flex items-center justify-center"><i className="fas fa-layer-group text-white text-xs"></i></button>
              </div>
           </div>
        </section>

        {/* Daily Progress */}
        <section className="px-6 py-4 flex justify-between items-center">
           <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Daily Goal Progress</span>
           <span className="text-sm font-black text-[#FF6B35]">25.0%</span>
        </section>

        {/* Action Button */}
        <section className="px-6 pb-20 pt-4">
           <button 
             onClick={toggleRide}
             className="w-full bg-[#FF6B35] h-16 rounded-xl flex items-center justify-center gap-6 group active:scale-[0.98] transition-all"
           >
             <span className="text-2xl font-black uppercase italic tracking-tighter text-black group-hover:tracking-normal transition-all">
               {isTracking ? 'Finish Ride' : 'Start Ride'}
             </span>
             <i className={`fas ${isTracking ? 'fa-square' : 'fa-play'} text-black text-xl`}></i>
           </button>
        </section>
      </div>
    </Layout>
  );
};

export default App;
