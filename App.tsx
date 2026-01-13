
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import { getBikeRecommendations } from './services/geminiService';
import { GroundingSource, LaneType, HazardReport, HazardCategory, Amenity } from './types';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSafeMode, setIsSafeMode] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [hazards, setHazards] = useState<HazardReport[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [visibleAmenityTypes, setVisibleAmenityTypes] = useState<string[]>(['parking', 'repair', 'washroom', 'transit']);
  const [response, setResponse] = useState<{ text: string, sources: GroundingSource[] } | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      });
    }

    // Initial Simulated Hazards
    setHazards([
      { id: 'h1', category: 'construction', lat: 51.0447, lng: -114.0719, comment: 'LRT construction', timestamp: Date.now() },
      { id: 'h2', category: 'pothole', lat: 51.0486, lng: -114.0708, comment: 'Deep hole in lane', timestamp: Date.now() }
    ]);

    // Initial Simulated Amenities in Calgary
    setAmenities([
      { id: 'a1', name: 'Beltline Bike Rack', type: 'parking', lat: 51.0410, lng: -114.0720, description: 'Secure high-capacity racks' },
      { id: 'a2', name: 'Bow River Repair Stand', type: 'repair', lat: 51.0500, lng: -114.0650, description: 'Public tools and pump' },
      { id: 'a3', name: 'Prince\'s Island Washrooms', type: 'washroom', lat: 51.0540, lng: -114.0680, description: 'Seasonal public washrooms' },
      { id: 'a4', name: 'City Hall Station', type: 'transit', lat: 51.0458, lng: -114.0575, description: 'CTrain connection' },
      { id: 'a5', name: 'Bike Calgary Hub', type: 'repair', lat: 51.0435, lng: -114.0820, description: 'Full service community shop' }
    ]);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    const modePrefix = isSafeMode ? "Calculate the SAFEST possible bike route avoiding heavy traffic and hazards. Mention nearby amenities like parking or repair if relevant for: " : "";
    const result = await getBikeRecommendations(modePrefix + query, userLocation || undefined, hazards);
    setResponse(result);
    setLoading(false);
    
    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const toggleAmenityFilter = (type: string) => {
    setVisibleAmenityTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const submitHazard = (category: HazardCategory, comment: string) => {
    if (!userLocation) return;
    const newHazard: HazardReport = {
      id: Math.random().toString(36).substr(2, 9),
      category,
      lat: userLocation.lat,
      lng: userLocation.lng,
      comment,
      timestamp: Date.now()
    };
    setHazards([...hazards, newHazard]);
    setShowReportModal(false);
  };

  const hazardColors: Record<HazardCategory, string> = {
    pothole: 'bg-red-500',
    construction: 'bg-orange-500',
    debris: 'bg-yellow-600',
    'ice/snow': 'bg-blue-400',
    other: 'bg-purple-500'
  };

  const amenityIcons: Record<string, { icon: string, color: string }> = {
    parking: { icon: 'fa-parking', color: 'bg-blue-600' },
    repair: { icon: 'fa-wrench', color: 'bg-green-600' },
    washroom: { icon: 'fa-restroom', color: 'bg-indigo-500' },
    transit: { icon: 'fa-train', color: 'bg-red-500' }
  };

  return (
    <Layout>
      {/* Map with Hazard and Amenity Overlay */}
      <div className="relative h-80 bg-slate-200 overflow-hidden border-b border-gray-200">
        <img 
          src="https://picsum.photos/seed/yycbikemap/1200/800" 
          alt="Map Background" 
          className="w-full h-full object-cover opacity-60"
        />
        
        {/* User Location */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
           <div className="relative">
             <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
             <div className="relative bg-blue-600 w-5 h-5 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
               <i className="fas fa-bicycle text-[8px] text-white"></i>
             </div>
           </div>
        </div>

        {/* Hazard Markers (Simulated spread) */}
        {hazards.map((h, i) => (
          <div 
            key={h.id}
            className={`absolute w-3 h-3 rounded-full border border-white shadow-sm cursor-help ${hazardColors[h.category]}`}
            style={{ 
              top: `${20 + (i * 15) % 60}%`, 
              left: `${15 + (i * 25) % 70}%` 
            }}
            title={`${h.category}: ${h.comment}`}
          ></div>
        ))}

        {/* Amenity Markers */}
        {amenities.filter(a => visibleAmenityTypes.includes(a.type)).map((a, i) => (
          <div 
            key={a.id}
            className={`absolute w-7 h-7 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-[10px] cursor-pointer hover:scale-110 transition-transform ${amenityIcons[a.type].color}`}
            style={{ 
              top: `${10 + (i * 12) % 70}%`, 
              left: `${10 + (i * 18) % 75}%` 
            }}
            onClick={() => alert(`${a.name}: ${a.description}`)}
          >
            <i className={`fas ${amenityIcons[a.type].icon}`}></i>
          </div>
        ))}

        {/* Map UI Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
           <button className="bg-white p-2 rounded-lg shadow-md text-gray-700 hover:text-red-600"><i className="fas fa-plus"></i></button>
           <button className="bg-white p-2 rounded-lg shadow-md text-gray-700 hover:text-red-600"><i className="fas fa-minus"></i></button>
           <button className="bg-white p-2 rounded-lg shadow-md text-red-600"><i className="fas fa-crosshairs"></i></button>
        </div>

        <div className="absolute bottom-4 left-4 right-4 space-y-2">
           {/* Amenity Filter Bar */}
           <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide no-scrollbar">
             {Object.keys(amenityIcons).map(type => (
               <button
                 key={type}
                 onClick={() => toggleAmenityFilter(type)}
                 className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                   visibleAmenityTypes.includes(type) 
                    ? 'bg-white text-gray-800 border-2 border-red-500' 
                    : 'bg-gray-100/90 text-gray-500 border-2 border-transparent'
                 }`}
               >
                 <i className={`fas ${amenityIcons[type].icon} ${visibleAmenityTypes.includes(type) ? 'text-red-600' : ''}`}></i>
                 {type.charAt(0).toUpperCase() + type.slice(1)}
               </button>
             ))}
           </div>

           <button 
             onClick={() => setShowReportModal(true)}
             className="w-full bg-red-600 text-white py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform"
           >
             <i className="fas fa-bullhorn"></i> Report New Hazard
           </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Route Planning */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 -mt-8 relative z-20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <i className="fas fa-directions text-red-600"></i> Route Finder
            </h2>
            <div className="flex items-center gap-2 bg-gray-50 px-2 py-1 rounded-full">
              <span className={`text-[9px] font-bold ${isSafeMode ? 'text-green-600' : 'text-gray-400'}`}>
                {isSafeMode ? 'SAFE PATHS' : 'DIRECT'}
              </span>
              <button 
                onClick={() => setIsSafeMode(!isSafeMode)}
                className={`w-8 h-4 rounded-full relative transition-colors ${isSafeMode ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isSafeMode ? 'left-4.5' : 'left-0.5'}`}></div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-3">
            <div className="relative">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where would you like to go?"
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none text-sm bg-slate-50"
              />
              <button 
                type="submit"
                disabled={loading}
                className="absolute right-2 top-2 bg-red-600 text-white w-8 h-8 rounded-lg hover:bg-red-700 disabled:bg-gray-400 flex items-center justify-center"
              >
                {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-search"></i>}
              </button>
            </div>
          </form>
        </section>

        {/* AI Results */}
        {response && (
          <div ref={scrollRef} className="bg-red-50/50 border border-red-100 p-5 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-red-600">
              <i className="fas fa-sparkles"></i>
              <span className="font-bold text-xs uppercase tracking-widest">Recommended Route</span>
            </div>
            <div className="prose prose-sm text-gray-700 whitespace-pre-wrap text-xs leading-relaxed italic">
              "{response.text}"
            </div>
            {response.sources.length > 0 && (
              <div className="mt-4 pt-4 border-t border-red-100 flex flex-wrap gap-2">
                <span className="w-full text-[9px] font-bold text-gray-400 uppercase mb-1">Grounding Sources</span>
                {response.sources.map((s, i) => (
                  <a key={i} href={s.uri} target="_blank" className="text-[10px] text-blue-600 bg-white border border-blue-100 px-2 py-1 rounded-md shadow-xs">
                    {s.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Nearby Amenities Quick List */}
        <section>
          <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-widest flex justify-between items-center">
            Suggested Stops Nearby
            <span className="text-[10px] lowercase font-normal text-blue-600">view all</span>
          </h3>
          <div className="space-y-3">
            {amenities.slice(0, 3).map(a => (
              <div key={a.id} className="flex items-center gap-4 bg-white p-3 rounded-xl border border-gray-100 shadow-xs hover:border-red-200 transition-colors">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${amenityIcons[a.type].color}`}>
                  <i className={`fas ${amenityIcons[a.type].icon}`}></i>
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-gray-800">{a.name}</h4>
                  <p className="text-[10px] text-gray-500">{a.description}</p>
                </div>
                <button className="text-gray-300 hover:text-red-500">
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Legend */}
        <section className="bg-gray-900 text-white p-6 rounded-2xl">
          <h3 className="text-xs font-bold text-red-500 uppercase mb-4 tracking-widest">Hazard Awareness</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(hazardColors).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-2 group">
                <div className={`w-2.5 h-2.5 rounded-full ${color} group-hover:scale-125 transition-transform`}></div>
                <span className="text-[11px] capitalize text-gray-300">{cat}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Hazard Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden animate-in slide-in-from-bottom duration-300 shadow-2xl">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="font-bold text-gray-800">Identify Hazard</h3>
                <p className="text-[10px] text-gray-500">Help the YYC community stay safe</p>
              </div>
              <button onClick={() => setShowReportModal(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-3">
              {(Object.keys(hazardColors) as HazardCategory[]).map(cat => (
                <button 
                  key={cat}
                  onClick={() => {
                    const comment = prompt(`Describe the ${cat}:`) || "";
                    submitHazard(cat, comment);
                  }}
                  className="flex flex-col items-center gap-3 p-4 rounded-2xl border border-gray-100 hover:bg-red-50 hover:border-red-200 transition-all text-center group"
                >
                  <div className={`w-3 h-3 rounded-full ${hazardColors[cat]} group-hover:scale-125 transition-transform shadow-sm`}></div>
                  <span className="text-xs font-bold capitalize text-gray-700">{cat}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
