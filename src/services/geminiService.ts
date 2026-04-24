import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async analyzeScript(script: string) {
    const prompt = `
      Analyze the following video script and suggest:
      1. Scene divisions (text for each scene).
      2. Suggested character expressions for each scene.
      3. Key gestures for the robot character.
      4. Background suggestions.
      
      Script: "${script}"
      
      Respond in JSON format:
      {
        "scenes": [
          {
            "text": "...",
            "expression": "...",
            "gesture": "...",
            "background": "..."
          }
        ]
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      
      const text = response.text;
      if (!text) throw new Error("No response from AI");
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      return JSON.parse(text.substring(jsonStart, jsonEnd));
    } catch (error) {
      console.error("Gemini analysis error:", error);
      throw error;
    }
  },

  async generateCharacter(description: string) {
    const prompt = `
      Create a detailed JSON configuration for a robotic character based on this description: "${description}"
      Include: primaryColor, style (rounded/boxy), personality_trait, and expression_profile.
      Respond ONLY with valid JSON.
    `;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      const text = response.text;
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      return JSON.parse(text.substring(jsonStart, jsonEnd));
    } catch (error) {
      console.error("Gemini character generation error:", error);
      throw error;
    }
  },

  async askHelp(question: string) {
    const prompt = `
      You are Kyan AI Assistant. Help the user with: "${question}"
      Context: Kyan AI is a video production platform using AI robot characters.
      Respond in Arabic.
    `;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      return response.text;
    } catch (error) {
      console.error("Gemini help error:", error);
      throw error;
    }
  }
};

