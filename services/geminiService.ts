
import { GoogleGenAI } from "@google/genai";

// Fix: Always instantiate GoogleGenAI within the service functions to ensure fresh config
export const getAiResponse = async (userMessage: string, streamContext: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Você é um moderador de IA amigável para uma plataforma de streaming Web3 chamada watch2ganhe. 
      A stream atual é: ${streamContext}. 
      Um usuário diz: "${userMessage}". 
      Responda de forma concisa e incentive-os a ganhar pontos 3x4x4 assistindo aos criadores.`,
      config: {
        // Fix: must set a smaller thinkingBudget to reserve tokens for final output when maxOutputTokens is set.
        maxOutputTokens: 150,
        thinkingConfig: { thinkingBudget: 50 },
        temperature: 0.7,
      },
    });
    // Fix: Access .text property directly and provide a fallback string to ensure a string is always returned
    return response.text || "Incrível! Continue assistindo para acumular mais pontos 3x4x4.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Estou tendo problemas para me conectar ao watch2ganhe, mas continue assistindo para ganhar pontos!";
  }
};

export const summarizeChat = async (messages: string[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Resuma o sentimento desse chat no watch2ganhe: \n${messages.join('\n')}`,
      });
      // Fix: Access .text property directly and provide a fallback string
      return response.text || "O chat está muito vibrante e cheio de energia!";
    } catch (error) {
      return "O chat está bombando!";
    }
}
