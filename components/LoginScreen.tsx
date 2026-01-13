
import React, { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';
import { useGoogleLogin } from '@react-oauth/google';
import { GOOGLE_CLIENT_ID } from '../index';

type AuthMode = 'login' | 'signup';

const triggerHaptic = (pattern: number | number[] = 10): void => {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
};

const LoginScreen: React.FC = () => {
    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { login, signup, loginWithGoogle, isLoading, error, clearError } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                // Fetch user info from Google API using the access token
                const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                }).then(res => res.json());

                await loginWithGoogle({
                    email: userInfo.email,
                    name: userInfo.name,
                    picture: userInfo.picture
                });

                triggerHaptic(50);
            } catch (err) {
                console.error('Google Login Error:', err);
            }
        },
        onError: () => console.log('Google Login Failed'),
    });

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        triggerHaptic(50);

        if (mode === 'login') {
            await login(email, password);
        } else {
            await signup(email, password, name);
        }
    }, [mode, email, password, name, login, signup]);

    const toggleMode = useCallback(() => {
        triggerHaptic();
        clearError();
        setMode(mode === 'login' ? 'signup' : 'login');
    }, [mode, clearError]);

    return (
        <div className={`min-h-screen min-h-[100dvh] flex flex-col transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0A0A0A] text-white' : 'bg-gray-50 text-gray-900'
            }`}>
            {/* Theme Toggle Button */}
            <button
                onClick={() => {
                    triggerHaptic();
                    toggleTheme();
                }}
                className={`absolute top-6 right-6 z-50 w-10 h-10 rounded-full flex items-center justify-center transition-all ${theme === 'dark' ? 'bg-white/10 text-yellow-400' : 'bg-black/5 text-gray-900'
                    }`}
                aria-label="Toggle Theme"
            >
                <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} text-lg`} />
            </button>

            {/* Background Pattern */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full blur-3xl opacity-50 ${theme === 'dark'
                    ? 'bg-gradient-radial from-[#FF6B35]/10 via-transparent to-transparent'
                    : 'bg-gradient-radial from-[#FF6B35]/20 via-transparent to-transparent'
                    }`} />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-radial from-[#FF6B35]/5 via-transparent to-transparent rounded-full blur-2xl" />
            </div>

            {/* Content */}
            <div className="relative z-10 flex-1 flex flex-col px-6 py-8 safe-top">

                {/* Logo & Branding */}
                <div className="flex flex-col items-center pt-8 pb-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-[#FF6B35] to-[#e55a2b] rounded-2xl flex items-center justify-center shadow-lg shadow-[#FF6B35]/30 mb-6">
                        <i className={`fas fa-bicycle text-3xl ${theme === 'dark' ? 'text-black' : 'text-white'}`} />
                    </div>
                    <h1 className={`text-3xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        YYC Bike
                    </h1>
                    <p className={`${theme === 'dark' ? 'text-white/40' : 'text-gray-500'} text-sm mt-2 font-medium`}>
                        Track your Calgary cycling adventures
                    </p>
                </div>

                {/* Form Card */}
                <div className={`glass-effect rounded-2xl p-6 max-w-md mx-auto w-full transition-all duration-300 shadow-xl ${theme === 'dark' ? 'border-white/5' : 'border-white/40'}`}>
                    <h2 className={`text-xl font-bold mb-6 text-center ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name Field (Signup only) */}
                        {mode === 'signup' && (
                            <div className="space-y-2">
                                <label className={`text-xs font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                                    Full Name
                                </label>
                                <div className="relative">
                                    <i className={`fas fa-user absolute left-4 top-1/2 -translate-y-1/2 ${theme === 'dark' ? 'text-white/30' : 'text-gray-400'}`} />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Alex Rivera"
                                        className={`w-full rounded-xl py-4 pl-12 pr-4 transition-all outline-none border focus:ring-2 focus:ring-[#FF6B35]/20 ${theme === 'dark'
                                            ? 'bg-black/50 border-white/10 text-white placeholder-white/20 focus:border-[#FF6B35]/50'
                                            : 'bg-white/50 border-white/40 text-slate-900 placeholder-slate-400 focus:border-[#FF6B35] focus:bg-white'
                                            }`}
                                        required={mode === 'signup'}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email Field */}
                        <div className="space-y-2">
                            <label className={`text-xs font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                                Email Address
                            </label>
                            <div className="relative">
                                <i className={`fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 ${theme === 'dark' ? 'text-white/30' : 'text-gray-400'}`} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="rider@example.com"
                                    className={`w-full rounded-xl py-4 pl-12 pr-4 transition-all outline-none border focus:ring-2 focus:ring-[#FF6B35]/20 ${theme === 'dark'
                                        ? 'bg-black/50 border-white/10 text-white placeholder-white/20 focus:border-[#FF6B35]/50'
                                        : 'bg-white/50 border-white/40 text-slate-900 placeholder-slate-400 focus:border-[#FF6B35] focus:bg-white'
                                        }`}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className={`text-xs font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-white/40' : 'text-gray-500'}`}>
                                Password
                            </label>
                            <div className="relative">
                                <i className={`fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 ${theme === 'dark' ? 'text-white/30' : 'text-gray-400'}`} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className={`w-full rounded-xl py-4 pl-12 pr-12 transition-all outline-none border focus:ring-2 focus:ring-[#FF6B35]/20 ${theme === 'dark'
                                        ? 'bg-black/50 border-white/10 text-white placeholder-white/20 focus:border-[#FF6B35]/50'
                                        : 'bg-white/50 border-white/40 text-slate-900 placeholder-slate-400 focus:border-[#FF6B35] focus:bg-white'
                                        }`}
                                    required
                                    minLength={mode === 'signup' ? 6 : 1}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 ${theme === 'dark' ? 'text-white/30 hover:text-white/50' : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                                </button>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
                                <i className="fas fa-exclamation-circle text-red-500" />
                                <span className="text-red-400 text-sm">{error}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-[#FF6B35] to-[#e55a2b] h-14 rounded-xl font-black uppercase italic tracking-tight text-black text-lg shadow-lg shadow-[#FF6B35]/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <i className="fas fa-circle-notch fa-spin" />
                            ) : (
                                <>
                                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                                    <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-8">
                        <div className={`absolute inset-0 flex items-center ${theme === 'dark' ? 'text-white/10' : 'text-gray-200'}`}>
                            <div className="w-full border-t border-current" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
                            <span className={`px-4 ${theme === 'dark' ? 'bg-[#151515] text-white/30' : 'bg-white text-gray-400'}`}>
                                Or
                            </span>
                        </div>
                    </div>

                    {/* Social Login */}
                    <div className="flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                triggerHaptic();
                                if (GOOGLE_CLIENT_ID.includes('placeholder')) {
                                    alert('Google Login is not configured. Please add a valid Client ID in index.tsx');
                                    return;
                                }
                                googleLogin();
                            }}
                            className={`h-12 border rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${theme === 'dark'
                                ? 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                                : 'bg-white/60 border-white/40 text-slate-600 hover:bg-white hover:text-slate-900'
                                }`}
                        >
                            <i className="fab fa-google" />
                            <span className="text-sm font-medium">Continue with Google</span>
                        </button>
                    </div>


                </div>

                {/* Toggle Mode */}
                <div className="mt-6 text-center">
                    <button
                        onClick={toggleMode}
                        className={`text-xs font-bold uppercase tracking-wider transition-colors ${theme === 'dark' ? 'text-white/40 hover:text-white' : 'text-gray-400 hover:text-gray-900'
                            }`}
                    >
                        {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                        <span className="text-[#FF6B35]">
                            {mode === 'login' ? 'Sign Up' : 'Log In'}
                        </span>
                    </button>
                </div>

                {/* Footer */}
                <div className="mt-auto pt-8 text-center">
                    <p className="text-white/20 text-xs">
                        By continuing, you agree to our Terms of Service and Privacy Policy
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;
