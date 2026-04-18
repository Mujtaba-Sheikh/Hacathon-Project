import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateAiSummary(requestTitle: string, requestDescription: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize this help request for a community mentor. Title: ${requestTitle}. Description: ${requestDescription}. Provide a professional, concise summary.`,
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini AI Summary error:", error);
    return "AI was unable to generate a summary at this time.";
  }
}

export async function suggestSkills(bio: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this user bio/interests, suggest 5 relevant professional skills (short tokens). Bio: ${bio}. Return as a simple comma-separated list.`,
    });
    return response.text?.split(',').map(s => s.trim()) || [];
  } catch (error) {
    console.error("Gemini Suggest Skills error:", error);
    return [];
  }
}

export async function detectUrgency(title: string, description: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the urgency of this help request. Return only one word: 'Low', 'Medium', or 'High'. Title: ${title}. Description: ${description}.`,
    });
    const result = response.text?.trim() || "Low";
    return ['Low', 'Medium', 'High'].includes(result) ? result : "Low";
  } catch (error) {
    console.error("Gemini Detect Urgency error:", error);
    return "Low";
  }
}
