
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    id: string;
    email: string;
    name: string;
    avatar: string;
    joinDate: string;
    totalRides: number;
    totalDistance: number;
    totalCalories: number;
    preferredRoutes: string[];
    achievements: Achievement[];
}

export interface GoogleUserData {
    email: string;
    name: string;
    picture: string;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt?: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<boolean>;
    loginWithGoogle: (data: GoogleUserData) => Promise<boolean>;
    signup: (email: string, password: string, name: string) => Promise<boolean>;
    logout: () => void;
    updateProfile: (updates: Partial<User>) => void;
    clearError: () => void;
}

// Mock user data for demo
const createMockUser = (email: string, name: string, avatarUrl?: string): User => ({
    id: 'user_' + Date.now(),
    email,
    name,
    avatar: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    joinDate: new Date().toISOString(),
    totalRides: 0,
    totalDistance: 0,
    totalCalories: 0,
    preferredRoutes: ['Bow River Pathway', 'Nose Creek Pathway'],
    achievements: [
        {
            id: 'first_ride',
            title: 'First Ride',
            description: 'Complete your first ride',
            icon: 'fa-flag-checkered',
        },
        {
            id: 'early_bird',
            title: 'Early Bird',
            description: 'Start a ride before 7 AM',
            icon: 'fa-sun',
        },
        {
            id: 'distance_10',
            title: '10K Club',
            description: 'Cycle 10 km in one ride',
            icon: 'fa-medal',
        },
        {
            id: 'streak_7',
            title: 'Week Warrior',
            description: 'Ride 7 days in a row',
            icon: 'fa-fire',
        },
    ],
});

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null });

                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1500));

                // Simple validation
                if (!email.includes('@') || password.length < 4) {
                    set({
                        isLoading: false,
                        error: 'Invalid email or password'
                    });
                    return false;
                }

                // Create mock user
                const name = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim() || 'Rider';
                const user = createMockUser(email, name);

                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null
                });

                return true;
            },

            loginWithGoogle: async (data: GoogleUserData) => {
                set({ isLoading: true, error: null });

                // Simulate API delay
                await new Promise(resolve => setTimeout(resolve, 800));

                const user = createMockUser(data.email, data.name, data.picture);

                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null
                });

                return true;
            },

            signup: async (email: string, password: string, name: string) => {
                set({ isLoading: true, error: null });

                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1500));

                // Validation
                if (!email.includes('@')) {
                    set({ isLoading: false, error: 'Please enter a valid email' });
                    return false;
                }
                if (password.length < 6) {
                    set({ isLoading: false, error: 'Password must be at least 6 characters' });
                    return false;
                }
                if (name.trim().length < 2) {
                    set({ isLoading: false, error: 'Please enter your name' });
                    return false;
                }

                const user = createMockUser(email, name);

                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null
                });

                return true;
            },

            logout: () => {
                set({
                    user: null,
                    isAuthenticated: false,
                    error: null
                });
            },

            updateProfile: (updates: Partial<User>) => {
                const currentUser = get().user;
                if (currentUser) {
                    set({
                        user: { ...currentUser, ...updates }
                    });
                }
            },

            clearError: () => {
                set({ error: null });
            },
        }),
        {
            name: 'yyc-bike-auth',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated
            }),
        }
    )
);
