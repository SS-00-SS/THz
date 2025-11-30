import { GoogleGenAI } from "@google/genai";
import { OpticalComponent } from "../types";

// Check if API key exists securely
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key is missing. AI features will not work.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateComponentExplanation = async (component: OpticalComponent): Promise<string> => {
  const ai = getClient();
  if (!ai) return "API Key not configured. Using static description.";

  try {
    const prompt = `
      Create a detailed, easy-to-understand educational explanation for the "${component.name}" in a Terahertz Time-Domain Spectroscopy (THz-TDS) system.
      
      Context:
      - Role in system: ${component.role}
      - Basic function: ${component.description}

      Requirements:
      - Explain the physics principle briefly (e.g., if it's an emitter, mention carrier acceleration or optical rectification).
      - Explain why it is crucial for the "Time-Domain" aspect.
      - Use clear, engaging language suitable for a physics undergraduate student.
      - Keep it under 200 words.
      - Format as markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No explanation generated.";
  } catch (error) {
    console.error("Error generating explanation:", error);
    return "Failed to retrieve AI explanation. Please check your connection or API key.";
  }
};

export const chatWithExpert = async (message: string, contextHistory: string[]): Promise<string> => {
  const ai = getClient();
  if (!ai) return "AI unavailable.";

  try {
    const systemInstruction = `You are a world-class expert in Optics and Terahertz Spectroscopy. 
    You are helpful, precise, and encouraging to students. 
    You are answering questions about a THz-TDS schematic.
    Keep answers concise but technically accurate.
    If asked about math, use simple text representations or LaTeX.`;

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
      },
      history: contextHistory.map(msg => ({
         role: 'user', // Simplified history for this demo, ideally mapping correctly
         parts: [{ text: msg }]
      })).slice(-4) // Keep context small for demo
    });

    const result = await chat.sendMessage({ message });
    return result.text || "I couldn't understand that.";
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to my knowledge base right now.";
  }
};