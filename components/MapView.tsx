
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useThemeStore } from '../stores/themeStore';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (color: string, icon: string) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `
      <div style="
        width: 36px;
        height: 36px;
        background: ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 2px solid white;
      ">
        <i class="fas ${icon}" style="
          transform: rotate(45deg);
          color: white;
          font-size: 14px;
        "></i>
      </div>
    `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36],
    });
};

const userIcon = createCustomIcon('#FF6B35', 'fa-person-biking');
const startIcon = createCustomIcon('#FFCC00', 'fa-location-dot');
const destinationIcon = createCustomIcon('#22c55e', 'fa-flag-checkered');
const hazardIcon = createCustomIcon('#ef4444', 'fa-triangle-exclamation');
const bikeStationIcon = createCustomIcon('#3b82f6', 'fa-bicycle');

// Calgary bike pathways (sample data)
const calgaryPathways = [
    {
        name: 'Bow River Pathway',
        color: '#22c55e',
        path: [
            [51.0447, -114.0719],
            [51.0460, -114.0650],
            [51.0475, -114.0580],
            [51.0490, -114.0520],
            [51.0505, -114.0450],
        ] as [number, number][],
    },
    {
        name: 'Nose Creek Pathway',
        color: '#3b82f6',
        path: [
            [51.0647, -114.0519],
            [51.0700, -114.0500],
            [51.0750, -114.0480],
            [51.0800, -114.0460],
        ] as [number, number][],
    },
    {
        name: 'Elbow River Pathway',
        color: '#8b5cf6',
        path: [
            [51.0347, -114.0619],
            [51.0300, -114.0550],
            [51.0250, -114.0480],
            [51.0200, -114.0420],
        ] as [number, number][],
    },
];

// Sample bike stations
const bikeStations = [
    { id: 1, name: 'Downtown Station', lat: 51.0447, lng: -114.0719, bikes: 8 },
    { id: 2, name: 'Kensington', lat: 51.0510, lng: -114.0820, bikes: 5 },
    { id: 3, name: 'Eau Claire', lat: 51.0530, lng: -114.0670, bikes: 12 },
    { id: 4, name: 'East Village', lat: 51.0460, lng: -114.0540, bikes: 3 },
];

const MapControls: React.FC<{
    onCenterUser: () => void;
    onToggleLayer: (layer: string) => void;
    activeLayer: string;
    showBikeMap: boolean;
    onToggleBikeMap: () => void;
}> = ({ onCenterUser, onToggleLayer, activeLayer, showBikeMap, onToggleBikeMap }) => {
    const { theme } = useThemeStore();
    return (
        <div className="absolute bottom-20 right-4 z-[1000] flex flex-col gap-2">
            <button
                onClick={onCenterUser}
                className={`w-11 h-11 glass-effect rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all ${theme === 'dark' ? 'text-white' : 'text-slate-600'}`}
                aria-label="Center on my location"
            >
                <i className="fas fa-crosshairs" />
            </button>
            <button
                onClick={() => onToggleLayer('pathways')}
                className={`w-11 h-11 glass-effect rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all ${activeLayer === 'pathways' ? 'bg-[#FF6B35] border-[#FF6B35] text-black backdrop-blur-none' : (theme === 'dark' ? 'text-white' : 'text-slate-600')
                    }`}
                aria-label="Toggle pathways"
            >
                <i className="fas fa-route" />
            </button>
            <button
                onClick={onToggleBikeMap}
                className={`w-11 h-11 glass-effect rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all ${showBikeMap ? 'bg-[#22c55e] border-[#22c55e] text-white backdrop-blur-none' : (theme === 'dark' ? 'text-white' : 'text-slate-600')
                    }`}
                aria-label="Toggle Bike Route Map"
                title="Toggle Bike Map"
            >
                <i className="fas fa-map" />
            </button>
            <button
                onClick={() => onToggleLayer('stations')}
                className={`w-11 h-11 glass-effect rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all ${activeLayer === 'stations' ? 'bg-[#FF6B35] border-[#FF6B35] text-black backdrop-blur-none' : (theme === 'dark' ? 'text-white' : 'text-slate-600')
                    }`}
                aria-label="Toggle bike stations"
            >
                <i className="fas fa-bicycle" />
            </button>
        </div>
    );
};

// User Location Tracker Component
const LocationTracker: React.FC<{
    onLocationUpdate: (pos: { lat: number; lng: number }) => void;
}> = ({ onLocationUpdate }) => {
    const map = useMap();

    useEffect(() => {
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    onLocationUpdate({ lat: latitude, lng: longitude });
                },
                () => {
                    // Default to Calgary downtown if geolocation fails
                    onLocationUpdate({ lat: 51.0447, lng: -114.0719 });
                }
            );
        }
    }, [onLocationUpdate]);

    return null;
};

// Route Recorder Component
const RouteRecorder: React.FC<{
    isRecording: boolean;
    onRouteUpdate: (route: [number, number][]) => void;
}> = ({ isRecording, onRouteUpdate }) => {
    const routeRef = useRef<[number, number][]>([]);

    useMapEvents({
        locationfound(e) {
            if (isRecording) {
                const newPoint: [number, number] = [e.latlng.lat, e.latlng.lng];
                routeRef.current = [...routeRef.current, newPoint];
                onRouteUpdate(routeRef.current);
            }
        },
    });

    useEffect(() => {
        if (!isRecording) {
            routeRef.current = [];
        }
    }, [isRecording]);

    return null;
};

interface MapViewProps {
    isTracking?: boolean;
    onLocationChange?: (pos: { lat: number; lng: number }) => void;
    className?: string;
    showControls?: boolean;
    startPoint?: { lat: number; lng: number; label?: string };
    endPoint?: { lat: number; lng: number; label?: string };
    plannedRoute?: [number, number][];
}

const MapView: React.FC<MapViewProps> = ({
    isTracking = false,
    onLocationChange,
    className = '',
    showControls = true,
    startPoint,
    endPoint,
    plannedRoute
}) => {
    const { theme } = useThemeStore();
    const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [recordedRoute, setRecordedRoute] = useState<[number, number][]>([]);
    const [activeLayer, setActiveLayer] = useState<string>('pathways');
    const [showPathways, setShowPathways] = useState(true);
    const [showStations, setShowStations] = useState(true);
    const [showBikeMap, setShowBikeMap] = useState(false);
    const mapRef = useRef<L.Map | null>(null);

    const handleLocationUpdate = useCallback((pos: { lat: number; lng: number }) => {
        setUserPosition(pos);
        onLocationChange?.(pos);
    }, [onLocationChange]);

    const handleCenterUser = useCallback(() => {
        if (userPosition && mapRef.current) {
            mapRef.current.flyTo([userPosition.lat, userPosition.lng], 15, {
                duration: 1,
            });
        }
    }, [userPosition]);

    const handleToggleLayer = useCallback((layer: string) => {
        if (layer === 'pathways') {
            setShowPathways(!showPathways);
            setActiveLayer(showPathways ? '' : 'pathways');
        } else if (layer === 'stations') {
            setShowStations(!showStations);
            setActiveLayer(showStations ? '' : 'stations');
        }
    }, [showPathways, showStations]);

    // Default center on Calgary
    const defaultCenter: [number, number] = [51.0447, -114.0719];
    const center = userPosition ? [userPosition.lat, userPosition.lng] as [number, number] : defaultCenter;

    return (
        <div className={`relative w-full h-full ${className}`}>
            {/* Map Status Bar */}
            <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-1.5">
                <div className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm glass-effect ${isTracking ? 'bg-[#FF6B35] border-[#FF6B35] text-black backdrop-blur-none' : (theme === 'dark' ? 'text-white' : 'text-slate-600')
                    }`}>
                    <span className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${isTracking ? 'bg-black animate-pulse' : 'bg-green-500'}`} />
                        {isTracking ? 'Recording Route' : 'GPS Active'}
                    </span>
                </div>
                {userPosition && (
                    <div className={`glass-effect shadow-sm text-[9px] font-medium px-3 py-1 rounded border ${theme === 'dark' ? 'text-white/70' : 'text-slate-500'}`}>
                        {userPosition.lat.toFixed(4)}, {userPosition.lng.toFixed(4)}
                    </div>
                )}
            </div>

            {/* Leaflet Map */}
            <MapContainer
                center={center}
                zoom={14}
                className="w-full h-full rounded-2xl"
                zoomControl={false}
                ref={mapRef}
                style={{ background: '#0A0A0A' }}
            >
                {/* Dynamic Theme Tiles or CyclOSM */}
                {showBikeMap ? (
                    <TileLayer
                        attribution='Map data &copy; <a href="https://www.cyclosm.org">CyclOSM</a> | <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png"
                        maxZoom={20}
                    />
                ) : (
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url={theme === 'dark'
                            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                        }
                    />
                )}

                {/* Location Tracker */}
                <LocationTracker onLocationUpdate={handleLocationUpdate} />

                {/* Route Recorder */}
                <RouteRecorder
                    isRecording={isTracking}
                    onRouteUpdate={setRecordedRoute}
                />

                {/* User Marker */}
                {userPosition && (
                    <Marker position={[userPosition.lat, userPosition.lng]} icon={userIcon}>
                        <Popup>
                            <div className="text-center">
                                <strong>Your Location</strong>
                                <br />
                                <small>Calgary, AB</small>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* Calgary Pathways */}
                {showPathways && calgaryPathways.map((pathway, index) => (
                    <Polyline
                        key={index}
                        positions={pathway.path}
                        pathOptions={{
                            color: pathway.color,
                            weight: 4,
                            opacity: 0.8,
                            dashArray: '10, 5',
                        }}
                    >
                        <Popup>
                            <strong>{pathway.name}</strong>
                            <br />
                            <small>Protected bike pathway</small>
                        </Popup>
                    </Polyline>
                ))}

                {/* Bike Stations */}
                {showStations && bikeStations.map((station) => (
                    <Marker
                        key={station.id}
                        position={[station.lat, station.lng]}
                        icon={bikeStationIcon}
                    >
                        <Popup>
                            <div className="text-center">
                                <strong>{station.name}</strong>
                                <br />
                                <span className="text-green-600">{station.bikes} bikes available</span>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {/* Planned Route */}
                {plannedRoute && plannedRoute.length > 1 && (
                    <Polyline
                        positions={plannedRoute}
                        pathOptions={{
                            color: '#3b82f6',
                            weight: 6,
                            opacity: 0.8,
                            dashArray: '1, 10',
                        }}
                    />
                )}

                {/* Start Point Marker */}
                {startPoint && (
                    <Marker position={[startPoint.lat, startPoint.lng]} icon={startIcon}>
                        <Popup>
                            <div className="text-center">
                                <strong className="text-[#FFCC00] uppercase tracking-wide text-xs">Start</strong>
                                <br />
                                <strong>{startPoint.label || 'Start Location'}</strong>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* End Point Marker */}
                {endPoint && (
                    <Marker position={[endPoint.lat, endPoint.lng]} icon={destinationIcon}>
                        <Popup>
                            <div className="text-center">
                                <strong className="text-[#22c55e] uppercase tracking-wide text-xs">Destination</strong>
                                <br />
                                <strong>{endPoint.label || 'Destination'}</strong>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* Recorded Route */}
                {recordedRoute.length > 1 && (
                    <Polyline
                        positions={recordedRoute}
                        pathOptions={{
                            color: '#FF6B35',
                            weight: 5,
                            opacity: 1,
                        }}
                    />
                )}
            </MapContainer>

            {/* Map Controls */}
            {showControls && (
                <MapControls
                    onCenterUser={handleCenterUser}
                    onToggleLayer={handleToggleLayer}
                    activeLayer={activeLayer}
                    showBikeMap={showBikeMap}
                    onToggleBikeMap={() => setShowBikeMap(!showBikeMap)}
                />
            )}

            {/* Legend */}
            <div className="absolute bottom-4 left-4 z-[1000] glass-effect rounded-xl p-3 shadow-lg">
                <div className={`text-[9px] font-bold uppercase tracking-wider mb-2 ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>Legend</div>
                <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px]">
                        <div className="w-3 h-3 bg-[#22c55e] rounded-full" />
                        <span className={theme === 'dark' ? 'text-white/70' : 'text-slate-600'}>Bow River</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px]">
                        <div className="w-3 h-3 bg-[#3b82f6] rounded-full" />
                        <span className={theme === 'dark' ? 'text-white/70' : 'text-slate-600'}>Nose Creek</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px]">
                        <div className="w-3 h-3 bg-[#8b5cf6] rounded-full" />
                        <span className={theme === 'dark' ? 'text-white/70' : 'text-slate-600'}>Elbow River</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default React.memo(MapView);
