import { GoogleGenerativeAI } from "@google/generative-ai";
import * as FileSystem from 'expo-file-system';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

const genAI = new GoogleGenerativeAI(API_KEY);

export const analyzeMealImage = async (imageUri: string) => {
    if (!API_KEY) {
        console.warn("No Gemini API Key provided.");
        return {
            food_name: "Unknown Food (No API Key)",
            calories: 0,
            protein: 0,
            carbs: 0,
            fats: 0,
            is_food: false
        };
    }

    try {
        const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: FileSystem.EncodingType.Base64 });
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Analyze this food image. Return a JSON object ONLY with the following structure:
    {
      "food_name": "string (short description)",
      "calories": number (estimated),
      "protein": number (grams),
      "carbs": number (grams),
      "fats": number (grams),
      "is_food": boolean (true if food is detected)
    }
    Do not use markdown formatting like \`\`\`json. Just return the raw JSON string.`;

        const result = await model.generateContent([
            prompt,
            { inlineData: { data: base64, mimeType: "image/jpeg" } }
        ]);

        const text = result.response.text();
        // Clean up any potential markdown backticks just in case
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);

    } catch (error) {
        console.error("Error analyzing meal:", error);
        return {
            food_name: "Error Analysing Food",
            calories: 0,
            protein: 0,
            carbs: 0,
            fats: 0,
            is_food: false
        };
    }
};

export const getCoachTips = async (history: any[]) => {
    if (!API_KEY) {
        return ["Please add an API Key to get personalized tips!", "Drink water.", "Sleep well."];
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
      You are a health coach. Here is the user's last 7 days of activity:
      ${JSON.stringify(history)}
      
      Based on this data, provide 3 short, personalized, actionable health tips for today.
      Return them as a JSON array of strings, e.g. ["Tip 1", "Tip 2", "Tip 3"].
      Do not use markdown.
      `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Error getting coach tips:", error);
        return ["Stay active today!", "Hydration is key.", "Try to get 8 hours of sleep."];
    }
}
