import { GoogleGenAI, Type } from "@google/genai";
import { UserStats, AIInsight } from "../types";

export const generateIndieInsight = async (stats: UserStats): Promise<AIInsight> => {
  if (!process.env.API_KEY) {
    // Fallback for demo mode if no key is present, though typical usage assumes key.
    return {
      archetype: "The Mystery Builder",
      summary: "We couldn't reach the AI brain, but your stats look like you've been busy shipping!",
      roast: "You probably deploy to production on Fridays without an API key.",
      superpower: "Manual Override"
    };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Analyze the following year-end statistics for an indie hacker/entrepreneur for the year 2025.
    
    User Name: ${stats.name}
    
    Finance (${stats.finance.platform}):
    - Total Revenue: $${stats.finance.totalRevenue}
    - MRR: $${stats.finance.mrr}
    - Churn: ${stats.finance.churnRate}%
    - Customers: ${stats.finance.customers}
    
    Social (${stats.social.platform}):
    - Impressions: ${stats.social.impressions}
    - New Followers: ${stats.social.newFollowers}
    
    Code:
    - Commits: ${stats.code.commits}
    - Streak: ${stats.code.longestStreak} days
    - Top Language: ${stats.code.topLanguage}

    Generate a JSON response with the following fields:
    1. 'archetype': A creative, witty title for this developer (e.g., "The Ramen Profiteer", "The Ship-posting King", "The MRR Monk").
    2. 'summary': A 2-sentence inspiring recap of their year.
    3. 'roast': A lighthearted, sarcastic roast about their work-life balance or stats.
    4. 'superpower': A specific skill they seem to have mastered based on the data.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            archetype: { type: Type.STRING },
            summary: { type: Type.STRING },
            roast: { type: Type.STRING },
            superpower: { type: Type.STRING },
          },
          required: ["archetype", "summary", "roast", "superpower"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIInsight;
  } catch (error) {
    console.error("Error generating insight:", error);
    return {
      archetype: "The Unstoppable Force",
      summary: "You crushed it this year despite the API hiccups. Keep shipping!",
      roast: "Your error handling is as nonexistent as this API connection.",
      superpower: "Resilience"
    };
  }
};
