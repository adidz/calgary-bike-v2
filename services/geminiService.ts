
import { GoogleGenAI } from "@google/genai";
import { GroundingSource, HazardReport } from "../types";

const API_KEY = process.env.API_KEY || "";

const getOfflineFallback = (query: string) => {
  return {
    text: `[OFFLINE MODE] Calgary cycling data for your query: "${query}". 
Note: Real-time traffic and hazard updates are currently unavailable. 
Safety Reminder: Calgary pathways have a 20km/h speed limit. Always yield to pedestrians.`,
    sources: [{ title: "Cached Calgary Cycle Guide", uri: "#" }]
  };
};

export const getBikeRecommendations = async (
  query: string, 
  userLocation?: { lat: number, lng: number },
  hazards: HazardReport[] = []
): Promise<{ text: string, sources: GroundingSource[] }> => {
  if (!navigator.onLine) {
    return getOfflineFallback(query);
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Determine if we should use Maps Grounding or Search Grounding
  // Location-heavy queries use gemini-2.5-flash
  const isLocationQuery = /near|at|by|where|close|nearby|location|park|mall|station/i.test(query);
  const model = isLocationQuery ? "gemini-2.5-flash" : "gemini-3-flash-preview";

  const prompt = `
    Context: User is in Calgary${userLocation ? ` near (${userLocation.lat}, ${userLocation.lng})` : ''}.
    Safety: ${hazards.length} hazards reported city-wide.
    Query: ${query}
    
    Task: Act as a Calgary cycling safety analyst. 
    1. Provide specific route advice using Calgary's bike network.
    2. Prioritize Regional Pathways and Protected Lanes for safety.
    3. Mention any relevant local bylaws or speed limits.
  `;

  try {
    const config: any = {
      tools: isLocationQuery ? [{ googleMaps: {} }] : [{ googleSearch: {} }]
    };

    if (isLocationQuery && userLocation) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: userLocation.lat,
            longitude: userLocation.lng
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: config,
    });

    const text = response.text || "No recommendations found.";
    const sources: GroundingSource[] = [];
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        } else if (chunk.maps) {
          sources.push({ title: chunk.maps.title, uri: chunk.maps.uri });
        }
      });
    }

    return { text, sources };
  } catch (error) {
    console.warn("Gemini API Error:", error);
    return getOfflineFallback(query);
  }
};
