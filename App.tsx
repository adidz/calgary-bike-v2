
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import { getBikeRecommendations } from './services/geminiService';
import { GroundingSource, LaneType, HazardReport, HazardCategory, Amenity } from './types';

const ElevationProfile: React.FC<{ profile: number[], gain: number, maxGrade: number }> = ({ profile, gain, maxGrade }) => {
  const width = 300;
  const height = 60;
  const min = Math.min(...profile);
  const max = Math.max(...profile);
  const range = max - min || 1;
  const points = profile.map((h, i) => {
    const x = (i / (profile.length - 1)) * width;
    const y = height - ((h - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="mt-4 bg-[#F8F9FA] border border-gray-200 rounded-xl p-3 shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Elevation Profile</span>
        <span className="text-[10px] font-bold text-blue-600">+{gain}m</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-12 overflow-visible">
        <polyline fill="none" stroke="#4285F4" strokeWidth="2" strokeLinejoin="round" points={points} />
        <path d={`M 0 ${height} L ${points} L ${width} ${height} Z`} fill="#4285F4" fillOpacity="0.1" />
      </svg>
    </div>
  );
};

interface SelectedItem { type: 'lane' | 'amenity' | 'hazard'; data: any; }

const App: React.FC = () => {
  const [startLoc, setStartLoc] = useState('Your location');
  const [endLoc, setEndLoc] = useState('');
  const [isNavMode, setIsNavMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFabExpanded, setIsFabExpanded] = useState(false);
  const [isOfflineAvailable, setIsOfflineAvailable] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  const [visibleHazardCategories, setVisibleHazardCategories] = useState<HazardCategory[]>(['pothole', 'construction', 'debris', 'ice/snow', 'other']);
  const [visibleLaneTypes, setVisibleLaneTypes] = useState<LaneType[]>(Object.values(LaneType));
  const [response, setResponse] = useState<{ text: string, sources: GroundingSource[], elevation?: { profile: number[], gain: number, maxGrade: number } } | null>(null);
  
  const [hazards, setHazards] = useState<HazardReport[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedData = localStorage.getItem('yyc_bike_offline_data');
    if (savedData) setIsOfflineAvailable(true);
    setHazards([
      { id: 'h1', category: 'construction', lat: 51.0447, lng: -114.0719, comment: 'Construction on bike lane', timestamp: Date.now() },
      { id: 'h2', category: 'pothole', lat: 51.0486, lng: -114.0708, comment: 'Pothole near curb', timestamp: Date.now() }
    ]);
  }, []);

  const handleRouteSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!endLoc.trim()) return;
    setLoading(true);
    const query = isNavMode ? `Best bike route from ${startLoc} to ${endLoc} in Calgary` : `Search for ${endLoc} in Calgary`;
    const result = await getBikeRecommendations(query, undefined, hazards);
    setResponse({ ...result, elevation: { profile: [10, 15, 12, 18, 25, 20, 15, 10], gain: 22, maxGrade: 3 } });
    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const hazardIcons: Record<HazardCategory, { icon: string, color: string }> = {
    pothole: { icon: 'fa-circle-dot', color: 'bg-[#EA4335]' },
    construction: { icon: 'fa-person-digging', color: 'bg-[#FBBC04]' },
    debris: { icon: 'fa-trash-can', color: 'bg-[#5F6368]' },
    'ice/snow': { icon: 'fa-snowflake', color: 'bg-[#4285F4]' },
    other: { icon: 'fa-circle-exclamation', color: 'bg-[#9334E6]' }
  };

  return (
    <Layout>
      <div className="relative h-[550px] bg-[#E8EAED] overflow-hidden">
        {/* Real Map Visual (Simulated) */}
        <div className="absolute inset-0 bg-[#E8EAED] flex items-center justify-center">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#BDC1C6 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            <img src="https://maps.gstatic.com/tactile/pane/default_geocode-2x.png" className="w-full h-full object-cover opacity-30 grayscale" alt="Map base" />
            
            {/* Simulated River */}
            <div className="absolute top-[45%] left-0 w-full h-12 bg-[#AADAFF] -rotate-2"></div>
            
            {/* ENHANCED Segmented Route Line */}
            {response && isNavMode && (
              <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none overflow-visible">
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="white" />
                  </marker>
                  <style>
                    {`
                      @keyframes dash {
                        to { stroke-dashoffset: -20; }
                      }
                      .route-animate {
                        stroke-dasharray: 4, 12;
                        animation: dash 1s linear infinite;
                      }
                    `}
                  </style>
                </defs>

                {/* Segment 1: Regional Pathway (Green) */}
                <path d="M 50 400 L 120 370" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round" />
                <text x="70" y="380" className="text-[8px] font-bold fill-emerald-800 opacity-60">REGIONAL</text>

                {/* Segment 2: Protected Lane (Blue) */}
                <path d="M 120 370 Q 200 300 250 240" fill="none" stroke="#3B82F6" strokeWidth="8" strokeLinecap="round" />
                <text x="180" y="280" className="text-[8px] font-bold fill-blue-800 opacity-60">PROTECTED</text>

                {/* Segment 3: Shared Road (Grey dashed) */}
                <path d="M 250 240 T 350 150" fill="none" stroke="#64748B" strokeWidth="8" strokeLinecap="round" strokeDasharray="10 5" />
                <text x="310" y="200" className="text-[8px] font-bold fill-slate-800 opacity-60">SHARED</text>

                {/* Animated Directional Flow Overlay */}
                <path 
                  d="M 50 400 L 120 370 Q 200 300 250 240 T 350 150" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  className="route-animate opacity-80"
                />

                {/* Points */}
                <circle cx="50" cy="400" r="8" fill="white" stroke="#4285F4" strokeWidth="4" />
                <circle cx="350" cy="150" r="6" fill="#EA4335" stroke="white" strokeWidth="2" />
              </svg>
            )}
        </div>

        {/* Floating Google Navigation UI */}
        <div className="absolute top-4 inset-x-4 z-40">
          {!isNavMode ? (
            <div className="pointer-events-none">
              <div className="pointer-events-auto flex items-center bg-white shadow-lg rounded-full px-4 py-2 border border-gray-100 transition-all">
                <button type="button" onClick={() => setIsDrawerOpen(true)} className="p-2 text-gray-500 hover:text-gray-900"><i className="fas fa-bars"></i></button>
                <input 
                  type="text" 
                  value={endLoc}
                  onChange={(e) => setEndLoc(e.target.value)}
                  onFocus={() => setIsNavMode(true)}
                  placeholder="Search here" 
                  className="flex-1 px-3 py-1 text-base outline-none bg-transparent placeholder-gray-500"
                />
                <button onClick={handleRouteSearch} className="p-2 text-blue-500"><i className="fas fa-search"></i></button>
              </div>
            </div>
          ) : (
            <div className="bg-[#1A73E8] shadow-2xl rounded-2xl p-4 animate-in slide-in-from-top duration-300">
               <div className="flex items-center gap-4 mb-4">
                  <button onClick={() => setIsNavMode(false)} className="text-white p-1"><i className="fas fa-arrow-left"></i></button>
                  <div className="flex-1 space-y-2">
                    <div className="relative">
                      <div className="absolute left-[-20px] top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                        <div className="w-2 h-2 rounded-full border border-white"></div>
                        <div className="w-[1px] h-4 border-l border-white border-dashed"></div>
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      </div>
                      <input 
                        type="text"
                        value={startLoc}
                        onChange={(e) => setStartLoc(e.target.value)}
                        className="w-full bg-white/20 text-white placeholder-white/70 px-3 py-1.5 rounded-md text-sm outline-none border border-white/10"
                        placeholder="Choose start point"
                      />
                    </div>
                    <input 
                      type="text"
                      value={endLoc}
                      onChange={(e) => setEndLoc(e.target.value)}
                      autoFocus
                      className="w-full bg-white text-gray-800 px-3 py-1.5 rounded-md text-sm outline-none"
                      placeholder="Choose destination"
                    />
                  </div>
                  <button onClick={handleRouteSearch} className="bg-white/10 text-white p-3 rounded-full hover:bg-white/20 transition-colors">
                    <i className={`fas ${loading ? 'fa-circle-notch fa-spin' : 'fa-directions'}`}></i>
                  </button>
               </div>
               <div className="flex gap-4 overflow-x-auto no-scrollbar">
                  {['Cycling', 'Walking', 'Transit'].map(m => (
                    <button key={m} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${m === 'Cycling' ? 'bg-white text-[#1A73E8]' : 'text-white hover:bg-white/10'}`}>
                      <i className={`fas ${m === 'Cycling' ? 'fa-bicycle' : m === 'Walking' ? 'fa-walking' : 'fa-bus'} mr-2`}></i>{m}
                    </button>
                  ))}
               </div>
            </div>
          )}
        </div>

        {/* Map Markers */}
        <div className="absolute inset-0 pointer-events-none">
          {hazards.filter(h => visibleHazardCategories.includes(h.category)).map((h, i) => (
            <div key={h.id} className="absolute pointer-events-auto cursor-pointer flex flex-col items-center" style={{ top: `${35 + (i * 12)}%`, left: `${40 + (i * 20)}%` }}>
               <svg width="24" height="38" viewBox="0 0 27 43" fill="none">
                  <path d="M13.5 0C6.05 0 0 6.05 0 13.5C0 23.625 13.5 42.1875 13.5 42.1875C13.5 42.1875 27 23.625 27 13.5C27 6.05 20.95 0 13.5 0Z" fill="#EA4335" />
                  <circle cx="13.5" cy="13.5" r="5.5" fill="white" />
                </svg>
            </div>
          ))}
          {!isNavMode && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <div className="w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-[#4285F4] rounded-full border-2 border-white"></div>
              </div>
            </div>
          )}
        </div>

        {/* Map Actions */}
        <div className="absolute bottom-6 right-4 z-40 flex flex-col gap-3">
          <button className="w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center text-gray-600"><i className="fas fa-layer-group text-sm"></i></button>
          <button className="w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center text-blue-500"><i className="fas fa-location-arrow text-sm"></i></button>
        </div>

        {/* FAB Menu */}
        <div className="absolute bottom-24 right-4 z-50 flex flex-col items-end gap-3 pointer-events-none">
          {isFabExpanded && (
            <div className="pointer-events-auto flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 mb-2">
              <button onClick={() => setShowOfflineModal(true)} className="bg-white text-gray-700 px-4 py-2 rounded-full shadow-lg text-xs font-medium flex items-center gap-2 border border-gray-100">
                <i className="fas fa-cloud-download text-blue-500"></i> Offline
              </button>
              <button onClick={() => setShowReportModal(true)} className="bg-white text-gray-700 px-4 py-2 rounded-full shadow-lg text-xs font-medium flex items-center gap-2 border border-gray-100">
                <i className="fas fa-plus-circle text-red-500"></i> Report
              </button>
            </div>
          )}
          <button onClick={() => setIsFabExpanded(!isFabExpanded)} className={`pointer-events-auto w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white transition-all ${isFabExpanded ? 'bg-[#5F6368] rotate-45' : 'bg-[#1A73E8]'}`}>
            <i className={`fas ${isFabExpanded ? 'fa-times' : 'fa-plus'} text-xl`}></i>
          </button>
        </div>
      </div>

      {/* Results Area */}
      <div className="bg-white px-6 py-6 min-h-[300px]">
        {response ? (
          <div ref={scrollRef} className="animate-in fade-in slide-in-from-top-4 duration-500">
            {isNavMode && (
              <div className="mb-6">
                <div className="flex items-center justify-between bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">22 min</h4>
                    <p className="text-sm text-gray-600">6.4 km via Elbow River Pathway</p>
                  </div>
                  <button className="bg-[#1A73E8] text-white px-6 py-2 rounded-full text-sm font-bold shadow-md">Start</button>
                </div>
                {/* Legend */}
                <div className="mt-4 flex gap-4 overflow-x-auto no-scrollbar pb-2">
                   <div className="flex items-center gap-2 flex-shrink-0">
                     <div className="w-3 h-3 bg-[#10B981] rounded-full"></div>
                     <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Regional</span>
                   </div>
                   <div className="flex items-center gap-2 flex-shrink-0">
                     <div className="w-3 h-3 bg-[#3B82F6] rounded-full"></div>
                     <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Protected</span>
                   </div>
                   <div className="flex items-center gap-2 flex-shrink-0">
                     <div className="w-3 h-3 border-2 border-[#64748B] border-dashed rounded-full"></div>
                     <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Shared/Road</span>
                   </div>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-500"><i className="fas fa-sparkles text-xs"></i></div>
              <h4 className="text-sm font-bold text-gray-900">{isNavMode ? 'Safety Analysis' : 'Search Insights'}</h4>
            </div>
            
            <div className="prose prose-sm text-gray-700 text-sm leading-relaxed mb-6">{response.text}</div>
            {response.elevation && <ElevationProfile profile={response.elevation.profile} gain={response.elevation.gain} maxGrade={response.elevation.maxGrade} />}
            
            {response.sources.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {response.sources.map((s, i) => (
                  <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="text-[11px] text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-bold hover:underline">{s.title}</a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
            <i className="fas fa-bicycle text-4xl mb-4 opacity-20"></i>
            <p className="text-sm font-medium">Search for a destination or plan a route<br/>to see safe cycling paths in Calgary.</p>
          </div>
        )}
      </div>

      {/* Sidebar Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsDrawerOpen(false)}></div>
          <div className="absolute inset-y-0 left-0 w-80 bg-white animate-in slide-in-from-left duration-300 flex flex-col">
             <div className="p-6 border-b border-gray-100 flex items-center gap-3">
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">Y</div>
                <div><h3 className="text-sm font-bold text-gray-900">YYC Bike Explorer</h3><p className="text-[11px] text-gray-500">Route Expert</p></div>
             </div>
             <div className="flex-1 overflow-y-auto py-4 px-6 space-y-6">
                <div>
                   <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">MAP LAYERS</h4>
                   <div className="space-y-1">
                      {Object.values(LaneType).map(type => (
                        <button key={type} onClick={() => setVisibleLaneTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])} className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm transition-colors ${visibleLaneTypes.includes(type) ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-700'}`}>
                          <i className={`fas fa-route ${visibleLaneTypes.includes(type) ? 'text-blue-500' : 'text-gray-400'}`}></i>{type}
                        </button>
                      ))}
                   </div>
                </div>
             </div>
             <div className="p-6 border-t border-gray-100"><button onClick={() => setIsDrawerOpen(false)} className="w-full bg-[#1A73E8] text-white py-2.5 rounded-lg font-bold text-sm">Return to Map</button></div>
          </div>
        </div>
      )}

      {/* Offline Modal */}
      {showOfflineModal && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-6">
           <div className="bg-white w-full max-w-sm rounded-lg shadow-2xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Offline Navigation</h3>
              <p className="text-sm text-gray-500 mb-6">Download the local bike network data for path finding without cellular service.</p>
              <div className="flex justify-end gap-2">
                 <button onClick={() => setShowOfflineModal(false)} className="px-4 py-2 text-sm font-medium text-gray-500">Cancel</button>
                 <button onClick={() => { localStorage.setItem('yyc_bike_offline_data', 'true'); setIsOfflineAvailable(true); setShowOfflineModal(false); }} className="px-4 py-2 text-sm font-bold text-blue-600">Download</button>
              </div>
           </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-6">
           <div className="bg-white w-full max-w-sm rounded-lg shadow-2xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Report a Hazard</h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                 {(Object.keys(hazardIcons) as HazardCategory[]).map(cat => (
                   <button key={cat} onClick={() => setShowReportModal(false)} className="flex flex-col items-center gap-2 p-3 border border-gray-200 rounded-lg">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs ${hazardIcons[cat].color}`}><i className={`fas ${hazardIcons[cat].icon.replace('fa-', '')}`}></i></div>
                     <span className="text-[11px] font-bold text-gray-700 capitalize">{cat}</span>
                   </button>
                 ))}
              </div>
              <button onClick={() => setShowReportModal(false)} className="w-full py-2 text-sm font-medium text-gray-500 border border-gray-200 rounded">Cancel</button>
           </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
