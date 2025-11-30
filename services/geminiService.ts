import { GoogleGenAI } from "@google/genai";
import { AspectRatio, MODEL_IMAGE, MODEL_TEXT } from "../types";

// Helper to get key securely from local storage (Client-side app requirement)
export const getStoredApiKey = (): string | null => {
  return localStorage.getItem("mmkai:gai_key");
};

export const setStoredApiKey = (key: string) => {
  localStorage.setItem("mmkai:gai_key", key);
};

export const clearStoredApiKey = () => {
  localStorage.removeItem("mmkai:gai_key");
};

const getClient = () => {
  const apiKey = getStoredApiKey();
  if (!apiKey) throw new Error("API Key Missing");
  return new GoogleGenAI({ apiKey });
};

// Convert Blob to Base64 stripped of data header for API
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data:image/png;base64, prefix
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

interface ImageGenOptions {
  prompt: string;
  imageParts: any[];
  aspectRatio: AspectRatio;
  seed?: number | null;
}

export const generateImage = async ({ prompt, imageParts, aspectRatio, seed }: ImageGenOptions): Promise<string> => {
  const ai = getClient();
  
  const config: any = {
    // gemini-2.5-flash-image config
    imageConfig: {}, 
  };

  if (aspectRatio !== AspectRatio.AUTO) {
    // SDK uses the string values like '3:4', '16:9' directly
    config.imageConfig.aspectRatio = aspectRatio;
  }
  
  // Note: Seed support varies by model version, but we pass it if provided in config
  if (typeof seed === 'number') {
    config.seed = seed;
  }

  // Combine image inputs with text prompt
  const contents = {
    parts: [...imageParts, { text: prompt }]
  };

  const response = await ai.models.generateContent({
    model: MODEL_IMAGE,
    contents: contents,
    config: config,
  });

  // Extract image from response
  // The response might contain an image directly in parts
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) throw new Error("No candidates returned");
  
  const parts = candidates[0].content.parts;
  const imagePart = parts.find((p: any) => p.inlineData);

  if (imagePart && imagePart.inlineData) {
     return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
  }

  throw new Error("No image generated in response");
};

export const generateTextDescription = async (file: File, instruction: string): Promise<string> => {
  const ai = getClient();
  const imagePart = await fileToGenerativePart(file);
  
  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: {
      parts: [imagePart, { text: instruction }]
    },
  });

  return response.text || "No description generated.";
};