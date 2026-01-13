
import React, { useState, useCallback } from 'react';
import MapView from './MapView';
import { useThemeStore } from '../stores/themeStore';

const triggerHaptic = (pattern: number | number[] = 10): void => {
    if ('vibrate' in navigator) navigator.vibrate(pattern);
};

interface RoutesPageProps {
    onTabChange: (tab: string) => void;
}

const RoutesPage: React.FC<RoutesPageProps> = ({ onTabChange }) => {
    const { theme } = useThemeStore();
    const [startLocation, setStartLocation] = useState('Current Location');
    const [destination, setDestination] = useState('');
    const [isPlanning, setIsPlanning] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [routeDetails, setRouteDetails] = useState<{ distance: string, time: string } | null>(null);
    const [suggestions] = useState(['Kensington', 'Downtown', 'Nose Hill Park', 'East Village']);

    // Map State for Planning
    const [startPoint, setStartPoint] = useState<{ lat: number, lng: number, label?: string } | undefined>(undefined);
    const [endPoint, setEndPoint] = useState<{ lat: number, lng: number, label?: string } | undefined>(undefined);
    const [plannedRoute, setPlannedRoute] = useState<[number, number][] | undefined>(undefined);

    const handleUseMyLocation = useCallback(() => {
        triggerHaptic();
        setIsLocating(true);
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((position) => {
                setStartLocation("Current Location");
                setIsLocating(false);
            }, () => {
                setIsLocating(false);
            });
        }
    }, []);

    const handleSwapLocations = useCallback(() => {
        triggerHaptic();
        const temp = startLocation;
        setStartLocation(destination);
        setDestination(temp);
    }, [startLocation, destination]);

    const handlePlanRoute = useCallback(async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!destination) return;

        triggerHaptic();
        setIsPlanning(true);
        setRouteDetails(null);
        setStartPoint(undefined);
        setEndPoint(undefined);
        setPlannedRoute(undefined);

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const mockStart = { lat: 51.0447, lng: -114.0719, label: startLocation || 'Start' }; // Downtown
        const mockEnd = { lat: 51.0510, lng: -114.0820, label: destination }; // Kensington

        const mockPath: [number, number][] = [
            [51.0447, -114.0719],
            [51.0460, -114.0750],
            [51.0480, -114.0780],
            [51.0500, -114.0800],
            [51.0510, -114.0820]
        ];

        setStartPoint(mockStart);
        setEndPoint(mockEnd);
        setPlannedRoute(mockPath);

        setRouteDetails({
            distance: '2.4 km',
            time: '12 min'
        });

        setIsPlanning(false);
        triggerHaptic([50, 50]);
    }, [startLocation, destination]);

    return (
        <div className={`flex flex-col h-[calc(100vh-80px)] transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0A0A0A] text-white' : 'bg-transparent text-slate-900'}`}>

            {/* Search Layout - Fixed Top */}
            <div className={`px-6 pt-16 pb-4 z-20 flex flex-col gap-4 ${theme === 'dark' ? 'bg-gradient-to-b from-black to-transparent' : ''}`} style={{ paddingTop: 'max(env(safe-area-inset-top), 20px)' }}>
                <h1 className="text-2xl font-black uppercase tracking-tight">Plan Ride</h1>

                <div className="glass-effect rounded-2xl p-4 shadow-xl">
                    <form onSubmit={handlePlanRoute} className="flex flex-col gap-3 relative">

                        {/* Connecting Line */}
                        <div className={`absolute left-[19px] top-8 bottom-8 w-0.5 -z-0 ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`} />

                        {/* Start Input */}
                        <div className="relative z-10 flex items-center">
                            <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#FFCC00] ${theme === 'dark' ? 'bg-[#151515]' : 'bg-white'}`} />
                            <input
                                type="text"
                                value={startLocation}
                                onChange={(e) => setStartLocation(e.target.value)}
                                placeholder="Start Location"
                                className={`w-full rounded-xl py-3 pl-10 pr-12 text-sm focus:ring-1 focus:ring-[#FFCC00] outline-none transition-all placeholder-current/20 ${theme === 'dark'
                                    ? 'bg-black/50 border border-white/10 text-white focus:border-[#FFCC00]'
                                    : 'bg-white/60 border border-slate-200 text-slate-900 focus:border-[#FFCC00]'
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={handleUseMyLocation}
                                className={`absolute right-3 text-[#FFCC00] hover:text-[#FFD700] transition-colors ${isLocating ? 'animate-pulse' : ''}`}
                                title="Use my current location"
                            >
                                <i className={`fas ${isLocating ? 'fa-circle-notch fa-spin' : 'fa-location-crosshairs'}`} />
                            </button>
                        </div>

                        {/* Swap Button */}
                        <button
                            type="button"
                            onClick={handleSwapLocations}
                            className={`absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-95 active:rotate-180 ${theme === 'dark' ? 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10' : 'bg-white text-slate-400 border border-slate-100 shadow-sm hover:text-slate-600'}`}
                        >
                            <i className="fas fa-arrow-right-arrow-left rotate-90 text-xs" />
                        </button>

                        {/* Destination Input */}
                        <div className="relative z-10">
                            <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#FF6B35] ${theme === 'dark' ? 'bg-[#151515]' : 'bg-white'}`} />
                            <input
                                type="text"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                placeholder="Where to?"
                                className={`w-full rounded-xl py-3 pl-10 pr-10 text-sm focus:ring-1 focus:ring-[#FF6B35] outline-none transition-all placeholder-current/20 ${theme === 'dark'
                                    ? 'bg-black/50 border border-white/10 text-white focus:border-[#FF6B35]'
                                    : 'bg-white/60 border border-slate-200 text-slate-900 focus:border-[#FF6B35]'
                                    }`}
                                autoFocus
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isPlanning || !destination}
                            className="mt-2 w-full bg-[#FF6B35] h-11 rounded-xl font-bold text-black uppercase tracking-wide text-xs shadow-lg shadow-[#FF6B35]/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isPlanning ? (
                                <>
                                    <i className="fas fa-circle-notch fa-spin" />
                                    Finding Route...
                                </>
                            ) : (
                                'Find Best Route'
                            )}
                        </button>
                    </form>
                </div>

                {/* Quick Suggestions */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                    {suggestions.map((s) => (
                        <button
                            key={s}
                            onClick={() => {
                                triggerHaptic();
                                setDestination(s);
                            }}
                            className={`px-4 py-2 rounded-full border text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${destination === s
                                ? 'bg-[#FF6B35] border-[#FF6B35] text-black'
                                : (theme === 'dark'
                                    ? 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10 hover:text-white'
                                    : 'bg-white/60 border-slate-200 text-slate-400 hover:bg-white hover:text-slate-600')
                                }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Results Overlay Section */}
            <div className="px-6 -mt-2 mb-4 relative z-10">
                {routeDetails && (
                    <div className="animate-slide-up">
                        <div className="glass-effect rounded-2xl p-4 flex items-center justify-between shadow-2xl">
                            <div className="flex gap-6">
                                <div>
                                    <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Time</div>
                                    <div className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{routeDetails.time}</div>
                                </div>
                                <div className={`w-px h-10 self-center ${theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'}`} />
                                <div>
                                    <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Dist</div>
                                    <div className={`text-xl font-bold mt-0.5 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{routeDetails.distance}</div>
                                </div>
                            </div>
                            <button
                                onClick={() => onTabChange('DASHBOARD')}
                                className="h-12 px-8 bg-[#FF6B35] text-black rounded-xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all hover:bg-[#e55a2b]"
                            >
                                GO
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Map Container */}
            <div className="flex-1 relative">
                <MapView
                    showControls={true}
                    startPoint={startPoint}
                    endPoint={endPoint}
                    plannedRoute={plannedRoute}
                />
            </div>

        </div>
    );
};

export default RoutesPage;
