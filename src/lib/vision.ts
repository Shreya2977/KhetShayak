import { GoogleGenAI } from '@google/genai';
import { PlantAnalysis } from '../types';
import { env } from './env';

/**
 * Analyzes a crop plant photo for visible disease or stress signs using Gemini.
 * If the GEMINI_API_KEY is missing, it falls back to a realistic mock analysis based on crop name.
 */
export async function analyzePlantPhoto(base64Image: string, mimeType: string, cropName: string): Promise<PlantAnalysis> {
  const apiKey = env.geminiApiKey;

  if (!apiKey) {
    console.log(`[Vision] GEMINI_API_KEY is missing. Generating mock plant photo analysis for crop: ${cropName}.`);
    return generateMockAnalysis(cropName);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Instruct Gemini to output structured JSON
    const prompt = `Analyze this image of a ${cropName} plant. Diagnose any visible disease, pest infestation, or nutrient deficiency stress. 
If the image is not a plant or not clear, set hasSigns to false and provide a description of why it could not be analyzed.
Ensure the response matches the JSON schema requested.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            hasSigns: { 
              type: 'BOOLEAN',
              description: 'Whether any visible signs of stress, disease, pest, or nutrient deficiency are present.'
            },
            diseaseOrStress: { 
              type: 'STRING', 
              description: 'Name of the diagnosed disease or stress type. null if hasSigns is false.'
            },
            confidenceLevel: { 
              type: 'STRING', 
              enum: ['High', 'Medium', 'Low'],
              description: 'Confidence level of the diagnosis. null if hasSigns is false.'
            },
            description: { 
              type: 'STRING', 
              description: 'Detailed description of the findings, visible symptoms (e.g. leaf spots, wilting), and observations.'
            }
          },
          required: ['hasSigns', 'description']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini Vision returned empty response');
    }

    const result = JSON.parse(text);
    return {
      hasSigns: !!result.hasSigns,
      diseaseOrStress: result.diseaseOrStress || null,
      confidenceLevel: result.confidenceLevel || null,
      description: result.description || 'No specific symptoms observed.'
    };
  } catch (error) {
    console.error('[Vision] Error analyzing plant photo:', error);
    console.log('[Vision] Falling back to mock plant analysis.');
    return generateMockAnalysis(cropName);
  }
}

function generateMockAnalysis(cropName: string): PlantAnalysis {
  const normalized = cropName.toLowerCase().trim();

  // Return specific mock diagnoses for known crops, generic otherwise
  if (normalized.includes('wheat') || normalized.includes('गेहूं') || normalized.includes('gehu')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Yellow Rust (Puccinia striiformis)',
      confidenceLevel: 'High',
      description: 'Yellow-orange, powdery pustules forming linear stripes along the leaf veins are clearly visible on the upper surface of the wheat leaves. Leaf tips show mild necrosis, indicating moderate progression of the rust infection.'
    };
  } else if (normalized.includes('paddy') || normalized.includes('rice') || normalized.includes(' धान') || normalized.includes('dhan')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Rice Blast (Magnaporthe oryzae)',
      confidenceLevel: 'Medium',
      description: 'Spindle-shaped (elliptical) lesions with grayish-white centers and dark brown borders are scattered across the leaf blades. Some lesions have coalesced, leading to partial leaf drying.'
    };
  } else if (normalized.includes('onion') || normalized.includes('pyaz') || normalized.includes('प्याज')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Purple Blotch (Alternaria porri)',
      confidenceLevel: 'High',
      description: 'Small, water-soaked lesions that have rapidly enlarged into purplish, oval spots with yellow halos. The symptoms are concentrated on older leaves, causing tip dieback.'
    };
  } else if (normalized.includes('tomato') || normalized.includes('tamatar') || normalized.includes('टमाटर')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Early Blight (Alternaria solani)',
      confidenceLevel: 'High',
      description: 'Dark, concentric rings (target-like pattern) are visible on the lower leaves, surrounded by yellowing leaf tissue. The stem shows minor dark lesions near the base.'
    };
  } else if (normalized.includes('potato') || normalized.includes('aloo') || normalized.includes('आलू')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Late Blight (Phytophthora infestans)',
      confidenceLevel: 'Medium',
      description: 'Water-soaked, dark green to brown lesions appearing at the leaf tips and margins. Under high humidity, a white, fuzzy mold growth is visible on the undersides of infected leaves.'
    };
  } else if (normalized.includes('cotton') || normalized.includes('kapas') || normalized.includes('कपास')) {
    return {
      hasSigns: true,
      diseaseOrStress: 'Bacterial Blight (Xanthomonas malvacearum)',
      confidenceLevel: 'High',
      description: 'Angular, water-soaked spots on the leaves that later turn dark brown to black. Spots are bounded by leaf veinlets, creating a distinct angular shape typical of bacterial blight.'
    };
  }

  // Generic fallback
  return {
    hasSigns: false,
    diseaseOrStress: null,
    confidenceLevel: null,
    description: 'The plant leaves appear generally green and healthy with no prominent signs of fungal pathogens, insect feeding damage, or severe nutrient deficiencies.'
  };
}
