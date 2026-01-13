
import React, { useState, useCallback } from 'react';
import { useAuthStore, Achievement } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';

const triggerHaptic = (pattern: number | number[] = 10): void => {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
};

interface StatItemProps {
    icon: string;
    label: string;
    value: string | number;
    unit?: string;
}

const StatItem: React.FC<StatItemProps> = ({ icon, label, value, unit }) => {
    const { theme } = useThemeStore();
    return (
        <div className="glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
                <i className={`fas ${icon} text-[#FF6B35] text-sm`} />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>{label}</span>
            </div>
            <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-black tabular-nums ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</span>
                {unit && <span className="text-[#FF6B35] text-xs font-bold uppercase">{unit}</span>}
            </div>
        </div>
    );
};

interface AchievementCardProps {
    achievement: Achievement;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
    const isUnlocked = !!achievement.unlockedAt;
    const { theme } = useThemeStore();

    return (
        <div className={`
      relative p-4 rounded-xl border transition-all shadow-sm
      ${isUnlocked
                ? (theme === 'dark' ? 'bg-[#FF6B35]/10 border-[#FF6B35]/30' : 'bg-[#FF6B35]/20 border-[#FF6B35]/40')
                : 'glass-effect opacity-50'
            }
    `}>
            <div className={`
        w-12 h-12 rounded-lg flex items-center justify-center mb-3
        ${isUnlocked
                    ? 'bg-[#FF6B35] text-black'
                    : (theme === 'dark' ? 'bg-white/10 text-white/30' : 'bg-slate-200 text-slate-400')
                }
      `}>
                <i className={`fas ${achievement.icon} text-xl`} />
            </div>
            <h4 className={`font-bold text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{achievement.title}</h4>
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>{achievement.description}</p>
            {isUnlocked && (
                <div className="absolute top-3 right-3">
                    <i className="fas fa-check-circle text-[#FF6B35]" />
                </div>
            )}
        </div>
    );
};

const ProfilePage: React.FC = () => {
    const { user, logout, updateProfile } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore(); // Use global theme store
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(user?.name || '');
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const handleSaveProfile = useCallback(() => {
        triggerHaptic();
        updateProfile({ name: editName });
        setIsEditing(false);
    }, [editName, updateProfile]);

    const handleLogout = useCallback(() => {
        triggerHaptic([50, 50, 50]);
        logout();
    }, [logout]);

    if (!user) return null;

    const memberSince = new Date(user.joinDate).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    return (
        <div className={`min-h-screen text-white pb-28 transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0A0A0A]' : 'bg-transparent'}`}>
            {/* Header Background */}
            <div className="relative h-40 bg-gradient-to-br from-[#FF6B35] via-[#e55a2b] to-[#c44a1f] overflow-hidden">
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-black/20 rounded-full blur-2xl" />

                {/* Edit Button */}
                <button
                    onClick={() => {
                        triggerHaptic();
                        setIsEditing(!isEditing);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-black/30 backdrop-blur rounded-lg flex items-center justify-center transition-all active:scale-95"
                    style={{ top: 'max(env(safe-area-inset-top, 0px), 16px)' }}
                >
                    <i className={`fas ${isEditing ? 'fa-times' : 'fa-pen'} text-white`} />
                </button>
            </div>

            {/* Profile Card */}
            <div className="px-6 -mt-16 relative z-10">
                <div className="glass-effect rounded-2xl p-6 shadow-xl">
                    {/* Avatar */}
                    <div className="flex flex-col items-center -mt-16 mb-4">
                        <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-xl shadow-black/50 overflow-hidden">
                            <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>

                    {/* Name & Email */}
                    <div className="text-center">
                        {isEditing ? (
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className={`rounded-xl py-3 px-4 text-center text-xl font-bold w-full focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/30 ${theme === 'dark' ? 'bg-black/50 border border-[#FF6B35]/50 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'}`}
                                autoFocus
                            />
                        ) : (
                            <h1 className={`text-2xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user.name}</h1>
                        )}
                        <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-white/40' : 'text-slate-500'}`}>{user.email}</p>
                        <div className="flex items-center justify-center gap-2 mt-3">
                            <i className="fas fa-calendar text-[#FF6B35] text-xs" />
                            <span className={`text-xs ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Member since {memberSince}</span>
                        </div>
                    </div>

                    {/* Save Button (Edit Mode) */}
                    {isEditing && (
                        <button
                            onClick={handleSaveProfile}
                            className="w-full h-12 bg-[#FF6B35] rounded-xl flex items-center justify-center gap-2 font-bold text-black mt-4 transition-all active:scale-[0.98]"
                        >
                            <i className="fas fa-check" />
                            Save Changes
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Section */}
            <section className="px-6 mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">
                    <i className="fas fa-chart-line text-[#FF6B35]" />
                    Your Stats
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    <StatItem icon="fa-bicycle" label="Total Rides" value={user.totalRides} />
                    <StatItem icon="fa-road" label="Distance" value={user.totalDistance.toFixed(1)} unit="km" />
                    <StatItem icon="fa-fire" label="Calories" value={user.totalCalories} unit="kcal" />
                    <StatItem icon="fa-clock" label="Avg Time" value="--" unit="min" />
                </div>
            </section>

            {/* Preferred Routes */}
            <section className="px-6 mt-6">
                <h2 className={`text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>
                    <i className="fas fa-route text-[#FF6B35]" />
                    Favorite Routes
                </h2>
                <div className="space-y-2">
                    {user.preferredRoutes.map((route, index) => (
                        <div
                            key={index}
                            className="glass-effect rounded-xl p-4 flex items-center justify-between shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#FF6B35]/20 rounded-lg flex items-center justify-center">
                                    <i className="fas fa-map-marker-alt text-[#FF6B35]" />
                                </div>
                                <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{route}</span>
                            </div>
                            <i className="fas fa-chevron-right text-slate-400/50" />
                        </div>
                    ))}
                </div>
            </section>

            {/* Achievements */}
            <section className="px-6 mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">
                    <i className="fas fa-trophy text-[#FF6B35]" />
                    Achievements
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    {user.achievements.map((achievement) => (
                        <AchievementCard key={achievement.id} achievement={achievement} />
                    ))}
                </div>
            </section>

            {/* Settings Section */}
            <section className="px-6 mt-6">
                <h2 className={`text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>
                    <i className="fas fa-cog text-[#FF6B35]" />
                    Settings
                </h2>
                <div className="glass-effect rounded-2xl overflow-hidden shadow-sm">
                    <SettingItem
                        icon="fa-moon"
                        label="Dark Mode"
                        hasToggle
                        isOn={theme === 'dark'}
                        onToggle={() => {
                            triggerHaptic();
                            toggleTheme();
                        }}
                    />
                    <SettingItem icon="fa-ruler" label="Units" value="Metric" />
                </div>
            </section>

            {/* Logout Button */}
            <section className="px-6 mt-6 mb-8">
                {showLogoutConfirm ? (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
                        <p className="text-center text-white/60 mb-4">Are you sure you want to log out?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 h-12 bg-white/10 rounded-xl font-bold text-white/60 transition-all active:scale-[0.98]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 h-12 bg-red-500 rounded-xl font-bold text-white transition-all active:scale-[0.98]"
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => {
                            triggerHaptic();
                            setShowLogoutConfirm(true);
                        }}
                        className="w-full h-14 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-center gap-3 text-red-400 font-bold transition-all active:scale-[0.98]"
                    >
                        <i className="fas fa-sign-out-alt" />
                        Log Out
                    </button>
                )}
            </section>
        </div>
    );
};

// Setting Item Component
interface SettingItemProps {
    icon: string;
    label: string;
    value?: string;
    hasToggle?: boolean;
    isOn?: boolean;
    onToggle?: () => void;
}

const SettingItem: React.FC<SettingItemProps> = ({ icon, label, value, hasToggle, isOn, onToggle }) => {
    const { theme } = useThemeStore();
    return (
        <div className={`flex items-center justify-between px-4 py-4 border-b last:border-0 active:bg-white/5 transition-colors ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
            <div className="flex items-center gap-3">
                <i className={`fas ${icon} w-5 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`} />
                <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{label}</span>
            </div>
            {hasToggle ? (
                <button
                    onClick={onToggle}
                    className={`
            w-12 h-7 rounded-full transition-all relative
            ${isOn ? 'bg-[#FF6B35]' : (theme === 'dark' ? 'bg-white/20' : 'bg-slate-200')}
          `}
                >
                    <div className={`
            absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all
            ${isOn ? 'left-6' : 'left-1'}
          `} />
                </button>
            ) : value ? (
                <span className={`${theme === 'dark' ? 'text-white/40' : 'text-slate-500'} text-sm`}>{value}</span>
            ) : (
                <i className="fas fa-chevron-right text-slate-400/50" />
            )}
        </div>
    );
};

export default ProfilePage;
