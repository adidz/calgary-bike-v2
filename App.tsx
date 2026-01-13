import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import Layout from './components/Layout';
import LoginScreen from './components/LoginScreen';
import MapView from './components/MapView';

const ProfilePage = React.lazy(() => import('./components/ProfilePage'));
const RoutesPage = React.lazy(() => import('./components/RoutesPage'));
const StatsPage = React.lazy(() => import('./components/StatsPage'));

import { useAuthStore } from './stores/authStore';
import { useThemeStore } from './stores/themeStore';

// Haversine formula for calculating distance between two GPS points
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Format seconds to MM:SS
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Get greeting based on time of day
const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

// Haptic feedback helper
const triggerHaptic = (pattern: number | number[] = 10): void => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};

// Stat Card Component
interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  unit?: string;
  progress?: number;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, unit, progress, className = '' }) => {
  const { theme } = useThemeStore();
  return (
    <div className={`p-4 sm:p-6 transition-colors duration-500 ${className}`}>
      <span className={`text-[10px] font-bold uppercase tracking-[0.15em] flex items-center gap-2 ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>
        <i className={`fas ${icon} text-[#FF6B35]`} />
        {label}
      </span>
      <div className="flex items-baseline gap-2 mt-3">
        <span className={`text-2xl sm:text-3xl font-black tabular-nums tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          {value}
        </span>
        {unit && (
          <span className="text-[#FF6B35] font-black text-xs uppercase">
            {unit}
          </span>
        )}
      </div>
      {typeof progress !== 'undefined' && (
        <div className={`mt-4 w-full h-1 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`}>
          <div
            className="h-full bg-[#FF6B35] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      )}
    </div>
  );
};

// Dashboard Component
const Dashboard: React.FC<{
  isTracking: boolean;
  velocity: number;
  totalKm: number;
  duration: number;
  avgSpeed: string;
  calories: number;
  dailyGoalProgress: number;
  gpsAccuracy: number | null;
  onToggleRide: () => void;
  onLocationChange: (pos: { lat: number; lng: number }) => void;
}> = React.memo(({
  isTracking,
  velocity,
  totalKm,
  duration,
  avgSpeed,
  calories,
  dailyGoalProgress,
  gpsAccuracy,
  onToggleRide,
  onLocationChange,
}) => {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const greeting = useMemo(() => getGreeting(), []);

  // Velocity bars configuration
  const velocityBars = useMemo(() => {
    const baseHeights = [0.4, 0.7, 1, 0.8, 0.5];
    return baseHeights.map(h => ({
      height: h * 40,
      active: isTracking
    }));
  }, [isTracking]);

  return (
    <div className={`min-h-screen font-sans selection:bg-[#FF6B35] selection:text-black transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0A0A0A] text-white' : 'text-slate-900'}`}>

      {/* Header Section - Glassmorphic */}
      <header
        className="px-4 sm:px-6 pt-4 pb-4 flex justify-between items-center border-b z-20 sticky top-0 glass-effect"
        style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
        }}
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl p-0.5 overflow-hidden shadow-lg ${theme === 'dark' ? 'bg-white' : 'bg-slate-200'}`}>
            <img
              src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"}
              alt="User avatar"
              className="w-full h-full"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col">
            <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>
              {greeting},
            </span>
            <h1 className={`text-lg sm:text-xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {user?.name || 'Rider'}
            </h1>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              triggerHaptic();
              useThemeStore.getState().toggleTheme();
            }}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all active:scale-95 ${theme === 'dark' ? 'bg-white/5 border border-white/10 text-white' : 'bg-white/60 border border-slate-200 text-slate-600'}`}
            aria-label="Toggle theme"
          >
            <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
          </button>
        </div>
      </header>

      {/* Status Bar */}
      <div className="bg-[#FF6B35] px-4 sm:px-6 py-2 flex justify-between items-center">
        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-black flex items-center gap-2">
          <span
            className={`w-2 h-2 bg-black rounded-full ${isTracking ? 'animate-pulse' : ''}`}
          />
          {isTracking ? 'Tracking Active' : 'Ready to Ride'}
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-black flex items-center gap-2">
          {gpsAccuracy !== null && (
            <span className="opacity-70">±{Math.round(gpsAccuracy)}m</span>
          )}
          Live Session
        </span>
      </div>

      {/* Velocity Display */}
      <section className="px-4 sm:px-6 py-8 sm:py-10 flex flex-col items-center">
        <div className="w-full flex justify-between items-end mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.15em] flex items-center gap-2">
              <i className="fas fa-gauge-high text-[#FF6B35]" />
              Real-time Velocity
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span
                className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter tabular-nums transition-all duration-300"
                style={{
                  textShadow: isTracking ? '0 0 40px rgba(255, 107, 53, 0.3)' : 'none'
                }}
              >
                {velocity.toFixed(1)}
              </span>
              <span className="text-[#FF6B35] font-black text-lg sm:text-xl italic uppercase">
                km/h
              </span>
            </div>
          </div>

          {/* Velocity Bars Visualizer */}
          <div className="flex items-end gap-1 pb-4">
            {velocityBars.map((bar, i) => (
              <div
                key={i}
                className={`
                  w-1.5 sm:w-2 bg-[#FF6B35] rounded-sm
                  transition-all duration-300 ease-out
                  ${isTracking ? 'animate-pulse' : ''}
                `}
                style={{
                  height: `${bar.height}px`,
                  opacity: isTracking ? 1 : 0.2,
                  animationDelay: `${i * 100}ms`
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Grid - Responsive & Glassmorphic */}
      <section className={`grid grid-cols-2 border-t border-b ${theme === 'dark' ? 'border-white/10' : 'border-slate-100 bg-white/30 backdrop-blur-md'}`}>
        <StatCard
          icon="fa-shuffle"
          label="Total Distance"
          value={totalKm.toFixed(2)}
          unit="km"
          progress={(totalKm / 10) * 100}
          className={theme === 'dark' ? 'border-r border-white/10' : 'border-r border-slate-100'}
        />
        <StatCard
          icon="fa-clock"
          label="Duration"
          value={formatTime(duration)}
          progress={(duration % 60) * 1.67}
        />
        <StatCard
          icon="fa-bolt"
          label="Avg Speed"
          value={avgSpeed}
          unit="km/h"
          className={`border-t ${theme === 'dark' ? 'border-white/10 border-r' : 'border-slate-100 border-r'}`}
        />
        <div className="p-4 sm:p-6 border-t border-white/10 relative">
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.15em] flex items-center gap-2">
            Calories
            <i className="fas fa-fire text-[#FF6B35]" />
          </span>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-2xl sm:text-3xl font-black tabular-nums">
              {calories}
            </span>
            <span className="text-white/60 font-black text-xs uppercase">
              kcal
            </span>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.15em] text-white/60 flex items-center gap-2">
            <i className="fas fa-location-dot text-[#FF6B35]" />
            Live Map
          </h3>
        </div>

        <div className="h-64 sm:h-72 rounded-2xl overflow-hidden border border-white/10">
          <MapView
            isTracking={isTracking}
            onLocationChange={onLocationChange}
            showControls={true}
          />
        </div>
      </section>

      {/* Daily Progress */}
      <section className="px-4 sm:px-6 py-4 flex justify-between items-center">
        <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white/40">
          Daily Goal Progress
        </span>
        <span className="text-sm font-black text-[#FF6B35]">
          {dailyGoalProgress.toFixed(1)}%
        </span>
      </section>

      {/* Action Button */}
      <section className="px-4 sm:px-6 pb-8 pt-4">
        <button
          onClick={onToggleRide}
          className={`
            w-full h-14 sm:h-16 rounded-xl
            flex items-center justify-center gap-4 sm:gap-6
            transition-all duration-200 ease-out
            active:scale-[0.98]
            focus-visible:ring-4 focus-visible:ring-[#FF6B35]/50
            shadow-lg
            ${isTracking
              ? 'bg-gradient-to-r from-red-500 to-red-600'
              : 'bg-gradient-to-r from-[#FF6B35] to-[#e55a2b]'
            }
          `}
          style={{
            boxShadow: isTracking
              ? '0 0 30px rgba(239, 68, 68, 0.3)'
              : '0 0 30px rgba(255, 107, 53, 0.3)'
          }}
        >
          <span className="text-xl sm:text-2xl font-black uppercase italic tracking-tight text-black">
            {isTracking ? 'Finish Ride' : 'Start Ride'}
          </span>
          <i className={`fas ${isTracking ? 'fa-square' : 'fa-play'} text-black text-lg sm:text-xl`} />
        </button>
      </section>
    </div>
  );
});

// Main App Component
const App: React.FC = () => {
  const { isAuthenticated, user, updateProfile } = useAuthStore();
  const { theme } = useThemeStore();

  // Sync theme with body
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('bg-[#0A0A0A]');
      document.body.classList.remove('bg-gray-50');
    } else {
      document.body.classList.add('bg-gray-50');
      document.body.classList.remove('bg-[#0A0A0A]', 'bg-black');
    }
  }, [theme]);

  // State
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [isTracking, setIsTracking] = useState(false);
  const [totalKm, setTotalKm] = useState(0);
  const [duration, setDuration] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [lastPos, setLastPos] = useState<{ lat: number, lng: number } | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  // Refs
  const timerRef = useRef<number | null>(null);
  const watchId = useRef<number | null>(null);

  // Memoized values
  const avgSpeed = useMemo(() => {
    if (duration > 0 && totalKm > 0) {
      return (totalKm / (duration / 3600)).toFixed(1);
    }
    return '0.0';
  }, [duration, totalKm]);

  const calories = useMemo(() => Math.floor(totalKm * 30), [totalKm]);
  const dailyGoalProgress = useMemo(() => Math.min(100, (totalKm / 10) * 100), [totalKm]);

  // Timer effect
  useEffect(() => {
    if (isTracking) {
      timerRef.current = window.setInterval(() => {
        setDuration(prev => prev + 1);
        setVelocity(prev => {
          const change = (Math.random() - 0.5) * 2;
          return Math.max(0, Math.min(35, prev + change));
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setVelocity(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]);

  // Update user stats when ride ends
  useEffect(() => {
    if (!isTracking && totalKm > 0 && user) {
      updateProfile({
        totalRides: (user.totalRides || 0) + 1,
        totalDistance: (user.totalDistance || 0) + totalKm,
        totalCalories: (user.totalCalories || 0) + calories,
      });
    }
  }, [isTracking]);

  // Toggle ride tracking
  const toggleRide = useCallback(() => {
    triggerHaptic(isTracking ? [50, 50, 50] : 100);

    if (isTracking) {
      if (watchId.current) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
      setIsTracking(false);
      setGpsAccuracy(null);
    } else {
      setIsTracking(true);
      setVelocity(18 + Math.random() * 4);

      if ('geolocation' in navigator) {
        watchId.current = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude, accuracy, speed } = pos.coords;
            setGpsAccuracy(accuracy);

            if (speed !== null && speed > 0) {
              setVelocity(speed * 3.6);
            }

            if (lastPos) {
              const dist = calculateDistance(lastPos.lat, lastPos.lng, latitude, longitude);
              if (dist > 0.001) {
                setTotalKm(prev => prev + dist);
              }
            }
            setLastPos({ lat: latitude, lng: longitude });
          },
          (error) => {
            console.warn('GPS Error:', error.message);
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          }
        );
      }
    }
  }, [isTracking, lastPos, user, updateProfile, calories]);

  const handleLocationChange = useCallback((pos: { lat: number; lng: number }) => {
    setLastPos(pos);
  }, []);

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'DASHBOARD':
        return (
          <Dashboard
            isTracking={isTracking}
            velocity={velocity}
            totalKm={totalKm}
            duration={duration}
            avgSpeed={avgSpeed}
            calories={calories}
            dailyGoalProgress={dailyGoalProgress}
            gpsAccuracy={gpsAccuracy}
            onToggleRide={toggleRide}
            onLocationChange={handleLocationChange}
          />
        );
      case 'ROUTES':
        return <RoutesPage onTabChange={setActiveTab} />;
      case 'STATS':
        return <StatsPage />;
      case 'SETTINGS':
        return <ProfilePage />;
      default:
        return null;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <i className="fas fa-circle-notch fa-spin text-3xl text-[#FF6B35]" />
        </div>
      }>
        {renderContent()}
      </Suspense>
    </Layout>
  );
};

export default App;
