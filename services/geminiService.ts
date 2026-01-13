
import { GoogleGenAI } from "@google/genai";
import { GroundingSource, HazardReport } from "../types";

const API_KEY = process.env.API_KEY || "";

export const getBikeRecommendations = async (
  query: string, 
  userLocation?: { lat: number, lng: number },
  hazards: HazardReport[] = []
): Promise<{ text: string, sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const locationContext = userLocation 
    ? `The user is currently near latitude ${userLocation.lat}, longitude ${userLocation.lng} in Calgary.` 
    : "The user is in Calgary.";

  const hazardContext = hazards.length > 0 
    ? `Current reported hazards in the city: ${hazards.map(h => `${h.category} at (${h.lat.toFixed(4)}, ${h.lng.toFixed(4)})`).join(', ')}.`
    : "No recent user-submitted hazards reported.";

  const prompt = `
    Context: ${locationContext}
    Safety Data: ${hazardContext}
    User Query: ${query}
    
    Task: Act as a Calgary cycling safety analyst. 
    1. If the user asks for a 'Safe Route', prioritize Regional Pathways (off-street) and Protected Lanes. 
    2. Analyze the user's route against traffic patterns and the reported hazards provided.
    3. Suggest alternatives if a standard route has reported construction or ice.
    4. Provide specific turn-by-turn safety advice for known tricky intersections in Calgary (e.g., 5th St & 12th Ave SW).
    
    Guidelines:
    - Use official City of Calgary bike lane data.
    - Mention speed limits (20km/h on pathways) and local bylaws.
    - Reference Google Search for real-time traffic or construction closures if possible.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "I'm sorry, I couldn't calculate a safe route at this time.";
    
    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    return { text, sources };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Error connecting to the safety analysis engine.", sources: [] };
  }
};
