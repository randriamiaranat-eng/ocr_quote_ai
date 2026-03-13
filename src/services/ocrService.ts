import { GoogleGenAI, Type } from '@google/genai';
import { MatchData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractMatchesFromImage(
  base64Image: string,
  mimeType: string,
  imageId: string,
  startIndex: number
): Promise<MatchData[]> {
  const prompt = `
    Tu es un expert en extraction de données à partir de captures d'écran de sites de paris sportifs.
    Analyse cette image et extrais tous les matchs de football (ou autres sports) visibles.
    Pour chaque match, trouve :
    - L'équipe à domicile (equipe_dom)
    - L'équipe à l'extérieur (equipe_ext)
    - La cote pour la victoire de l'équipe à domicile (quote_1)
    - La cote pour le match nul (quote_X)
    - La cote pour la victoire de l'équipe à l'extérieur (quote_2)

    Règles importantes :
    1. Sépare bien les noms d'équipes (souvent séparés par un tiret '-').
    2. Les cotes sont souvent sous les labels '1', 'X', '2'.
    3. Normalise les cotes : remplace les virgules par des points (ex: 1,59 -> 1.59).
    4. Si une cote est introuvable, retourne "NULL".
    5. Fournis un score de confiance estimé entre 0.0 et 1.0 pour l'extraction de ce match (ex: 0.95 si très clair, 0.5 si flou ou incertain).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              equipe_dom: { type: Type.STRING },
              equipe_ext: { type: Type.STRING },
              quote_1: { type: Type.STRING },
              quote_X: { type: Type.STRING },
              quote_2: { type: Type.STRING },
              confidence: { type: Type.NUMBER, description: "Score de confiance entre 0.0 et 1.0" }
            },
            required: ["equipe_dom", "equipe_ext", "quote_1", "quote_X", "quote_2", "confidence"]
          }
        }
      }
    });

    const text = response.text || '[]';
    const parsedData = JSON.parse(text);

    return parsedData.map((item: any, index: number) => ({
      id: crypto.randomUUID(),
      match_: startIndex + index,
      equipe_dom: item.equipe_dom,
      equipe_ext: item.equipe_ext,
      quote_1: item.quote_1,
      quote_X: item.quote_X,
      quote_2: item.quote_2,
      confidence: item.confidence,
      sourceImageId: imageId,
    }));
  } catch (error) {
    console.error("Erreur lors de l'extraction OCR:", error);
    throw error;
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
}
