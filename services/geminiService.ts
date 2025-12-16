import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ClassificationType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeUnderwaterImage = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming JPEG for simplicity, or detect from input
              data: base64Image,
            },
          },
          {
            text: `Analyze this underwater sensor image to classify the central object.
            
            Strict Visual Criteria:
            1. NAVAL MINE (Hostile):
               - Perfect spherical or cylindrical shape.
               - Distinct protruding spikes (Hertz horns) spaced evenly.
               - Smooth, manufactured surface texture.
               - High symmetry.

            2. ROCK/DEBRIS (Safe):
               - Irregular, asymmetrical polygon shape.
               - Jagged, random edges.
               - No spikes/horns.
               - Rough, uneven surface texture.

            Task:
            - Classify as "MINE" or "ROCK". 
            - If the object is irregular and lacks spikes, it MUST be classified as ROCK.
            - Do not hallucinate spikes if they are not clearly visible.
            - Provide a confidence score based on the clarity of features.

            Return JSON.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classification: {
              type: Type.STRING,
              enum: ["MINE", "ROCK", "UNKNOWN"],
              description: "The primary classification of the object.",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence score 0-100",
            },
            reasoning: {
              type: Type.STRING,
              description: "Detailed visual reasoning citing specific features (e.g. 'spikes detected', 'irregular edges observed')",
            },
            materialAssessment: {
              type: Type.STRING,
              description: "Assessment of surface material",
            },
            tacticalAction: {
              type: Type.STRING,
              description: "Recommended course of action for the submarine",
            },
          },
          required: ["classification", "confidence", "reasoning", "materialAssessment", "tacticalAction"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);

    return {
      classification: data.classification as ClassificationType,
      confidence: data.confidence,
      reasoning: data.reasoning,
      materialAssessment: data.materialAssessment,
      tacticalAction: data.tacticalAction,
      timestamp: new Date().toLocaleTimeString(),
    };

  } catch (error) {
    console.error("Analysis Failed:", error);
    // Include the actual error message for better debugging
    const errorMessage = error instanceof Error ? error.message : "Unknown Error";
    throw new Error(`Sonar Analysis Failed: Signal Interrupted [${errorMessage}]`);
  }
};