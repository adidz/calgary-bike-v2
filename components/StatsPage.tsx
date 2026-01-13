import React from 'react';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';

const StatsPage: React.FC = () => {
    const { user } = useAuthStore();
    const { theme } = useThemeStore();

    return (
        <div className={`min-h-screen p-6 pt-16 transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0A0A0A] text-white' : 'text-slate-900'}`}>
            <header className="mb-6" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <h1 className="text-2xl font-black uppercase tracking-tight">Statistics</h1>
                <p className={`${theme === 'dark' ? 'text-white/40' : 'text-slate-500'} text-sm mt-1`}>Your cycling journey</p>
            </header>

            {/* Weekly Summary */}
            <div className={`glass-effect rounded-2xl p-6 shadow-xl mb-6 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6B35]/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.15em] text-[#FF6B35] mb-4">
                    This Week
                </h2>
                <div className="flex items-baseline gap-2">
                    <span className={`text-5xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.totalDistance.toFixed(1) || '0.0'}</span>
                    <span className="text-[#FF6B35] font-black uppercase text-sm">km</span>
                </div>
                <p className={`${theme === 'dark' ? 'text-white/40' : 'text-slate-600'} text-sm mt-4 font-medium`}>
                    {user && user.totalDistance > 0 ? "You're doing great! Keep riding 🚴" : "Start your first ride to see stats!"}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="glass-effect rounded-xl p-4 shadow-sm">
                    <i className="fas fa-bicycle text-[#FF6B35] mb-3 text-lg" />
                    <div className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.totalRides || 0}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Total Rides</div>
                </div>
                <div className="glass-effect rounded-xl p-4 shadow-sm">
                    <i className="fas fa-fire text-[#FF6B35] mb-3 text-lg" />
                    <div className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.totalCalories || 0}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Calories</div>
                </div>
                <div className="glass-effect rounded-xl p-4 shadow-sm">
                    <i className="fas fa-clock text-[#FF6B35] mb-3 text-lg" />
                    <div className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{(user?.totalDistance || 0 * 4).toFixed(0)}m</div>
                    <div className={`text-[9px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Ride Time</div>
                </div>
                <div className="glass-effect rounded-xl p-4 shadow-sm">
                    <i className="fas fa-trophy text-[#FF6B35] mb-3 text-lg" />
                    <div className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.achievements.filter(a => a.unlockedAt).length || 0}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Achievements</div>
                </div>
            </div>

            {/* Weekly Chart */}
            <div className="glass-effect rounded-2xl p-6 shadow-sm">
                <h3 className={`text-[10px] font-black uppercase tracking-[0.15em] mb-6 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>
                    Weekly Activity
                </h3>
                <div className="flex items-end justify-between h-32 gap-3">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                        const height = Math.random() * 80 + 20;
                        return (
                            <div key={i} className="flex-1 flex flex-col items-center gap-3">
                                <div
                                    className={`w-full rounded-t-lg transition-all duration-1000 ease-out ${height > 70 ? 'bg-[#FF6B35]' : 'bg-[#FF6B35]/30'}`}
                                    style={{ height: `${height}%` }}
                                />
                                <span className={`text-[10px] font-bold ${theme === 'dark' ? 'text-white/30' : 'text-slate-400'}`}>{day}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default StatsPage;
