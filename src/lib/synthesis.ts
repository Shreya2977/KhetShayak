import { GoogleGenAI } from '@google/genai';
import { AdvisoryReport, WeatherData, MandiPrice, PlantAnalysis } from '../types';
import { env } from './env';

/**
 * Synthesizes crop, weather, mandi, and image analysis into a final JSON advisory report.
 * If the GEMINI_API_KEY is missing, it falls back to a locally generated advisory report.
 */
export async function synthesizeAdvisory(
  cropName: string,
  district: string,
  weatherData: WeatherData,
  mandiData: MandiPrice[],
  visionData: PlantAnalysis | null,
  language: 'en' | 'hi'
): Promise<AdvisoryReport> {
  const apiKey = env.geminiApiKey;

  if (!apiKey) {
    console.log(`[Synthesis] GEMINI_API_KEY is missing. Generating mock advisory report in ${language}.`);
    return generateMockAdvisory(cropName, district, weatherData, mandiData, visionData, language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Format mandi data for the prompt
    const mandiText = mandiData.map(m => `- ${m.mandiName}: ₹${m.pricePerQuintal}/quintal (Trend: ${m.trend})`).join('\n');
    
    // Format vision data for the prompt
    const visionText = visionData 
      ? `Plant Health Diagnosis:\n- Visible symptoms: ${visionData.hasSigns ? 'Yes' : 'No'}\n- Diagnosed Issue: ${visionData.diseaseOrStress || 'None'}\n- Confidence: ${visionData.confidenceLevel || 'N/A'}\n- Observations: ${visionData.description}`
      : 'Plant Health Diagnosis: No plant photo uploaded for analysis.';

    const systemPrompt = `You are KhetSahayak, an expert AI agronomy advisor specializing in smallholder farming in India.
Your task is to analyze weather forecast, regional market (mandi) prices, and plant health data to produce a concise advisory report.
The report must be tailored for a smallholder farmer in the district of ${district} growing ${cropName}.

INPUT DATA:
1. Crop: ${cropName}
2. District: ${district}
3. Weather: ${weatherData.temperature}°C, ${weatherData.description}, ${weatherData.humidity}% humidity, ${weatherData.rainfall ? weatherData.rainfall + ' mm rain' : 'no recent rain'}.
4. Mandi Prices:\n${mandiText}
5. Plant Health:\n${visionText}

RESPONSE LANGUAGE:
You MUST write all findings and actions in ${language === 'hi' ? 'Hindi (हिन्दी)' : 'English'}.
Keep the language extremely plain, friendly, clear, and action-oriented for a farmer.

OUTPUT SCHEMA:
Generate a JSON object with:
- "findings": An array of EXACTLY 3 key observations.
- "actionPlan": An array of EXACTLY 3 prioritized, sequential, actionable recommendations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            findings: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Exactly 3 bulleted findings in the chosen language.'
            },
            actionPlan: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Exactly 3 prioritized, action-oriented recommendations in the chosen language.'
            }
          },
          required: ['findings', 'actionPlan']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini Synthesis returned empty response');
    }

    const result = JSON.parse(text);
    
    // Pad or trim findings and actions to ensure exactly 3 of each
    const findings: [string, string, string] = [
      result.findings?.[0] || 'No findings available.',
      result.findings?.[1] || 'No further findings.',
      result.findings?.[2] || 'No additional observations.'
    ];

    const actionPlan: [string, string, string] = [
      result.actionPlan?.[0] || 'No actions recommended.',
      result.actionPlan?.[1] || 'Keep monitoring crop conditions.',
      result.actionPlan?.[2] || 'Consult local agri-officer if issues persist.'
    ];

    return { findings, actionPlan };
  } catch (error) {
    console.error('[Synthesis] Error synthesizing advisory:', error);
    console.log('[Synthesis] Falling back to mock synthesis.');
    return generateMockAdvisory(cropName, district, weatherData, mandiData, visionData, language);
  }
}

function generateMockAdvisory(
  cropName: string,
  district: string,
  weatherData: WeatherData,
  mandiData: MandiPrice[],
  visionData: PlantAnalysis | null,
  language: 'en' | 'hi'
): AdvisoryReport {
  // Sort mandis to find the highest price
  const sortedMandis = [...mandiData].sort((a, b) => b.pricePerQuintal - a.pricePerQuintal);
  const bestMandi = sortedMandis[0] || { mandiName: 'Local Market', pricePerQuintal: 2500, trend: 'stable' };

  if (language === 'hi') {
    const findings: [string, string, string] = [
      `मौसम सलाह: वर्तमान में ${district} का तापमान लगभग ${weatherData.temperature}°C है, जिसमें ${weatherData.humidity}% आर्द्रता के साथ '${weatherData.description}' देखा गया है। ${weatherData.rainfall ? `हाल ही में ${weatherData.rainfall} मिमी वर्षा दर्ज की गई है।` : 'अभी वर्षा की कोई संभावना नहीं है।'}`,
      `बाजार मूल्य: ${cropName} का सर्वोत्तम दाम ${bestMandi.mandiName} में ₹${bestMandi.pricePerQuintal}/क्विंटल चल रहा है, जिसका रुख (${bestMandi.trend === 'up' ? 'तेजी' : bestMandi.trend === 'down' ? 'मंदी' : 'स्थिर'}) है।`,
      visionData?.hasSigns 
        ? `फसल रोग चेतावनी: आपकी फसल में ${visionData.diseaseOrStress} के लक्षण (${visionData.confidenceLevel} विश्वसनीयता के साथ) दिखाई दे रहे हैं। विवरण: ${visionData.description}`
        : `फसल स्वास्थ्य: आपकी ${cropName} की फसल सामान्य रूप से स्वस्थ दिख रही है, पत्तों पर किसी बड़े रोग या कीड़ों के लक्षण नहीं हैं।`
    ];

    const actionPlan: [string, string, string] = [
      weatherData.humidity > 80 && !weatherData.rainfall
        ? `आर्द्रता ${weatherData.humidity}% होने के कारण फंगल इन्फेक्शन का खतरा है। खेतों में पानी जमा न होने दें और जल निकासी दुरुस्त रखें।`
        : `तापमान ${weatherData.temperature}°C है, इसलिए नमी बनाए रखने के लिए शाम के समय हल्की सिंचाई करें।`,
      visionData?.hasSigns 
        ? `रोग नियंत्रण: ${visionData.diseaseOrStress} के समाधान के लिए तुरंत किसी प्रमाणित कृषि सेवा केंद्र से संपर्क कर अनुशंसित दवा का छिड़काव करें।`
        : `पोषण प्रबंधन: फसल की बढ़वार बढ़ाने के लिए जैविक खाद या 19:19:19 NPK का संतुलित छिड़काव करें।`,
      bestMandi.trend === 'up'
        ? `बिक्री रणनीति: ${bestMandi.mandiName} में भाव बढ़ रहे हैं। यदि आपकी फसल तैयार है, तो अगले 2-3 दिनों में माल बेचने पर विचार करें।`
        : `बाजार सलाह: भाव अभी ${bestMandi.trend === 'down' ? 'नीचे गिर' : 'स्थिर'} रहे हैं, आवश्यकतानुसार धीरे-धीरे माल निकालें और अन्य नजदीकी मंडियों के दाम भी जांचते रहें।`
    ];

    return { findings, actionPlan };
  } else {
    const findings: [string, string, string] = [
      `Weather Insight: Current weather in ${district} is ${weatherData.temperature}°C with '${weatherData.description}' and ${weatherData.humidity}% humidity. ${weatherData.rainfall ? `Recorded ${weatherData.rainfall} mm of rain.` : 'No rain recorded recently.'}`,
      `Market Price: Best rate for ${cropName} is ₹${bestMandi.pricePerQuintal}/quintal at ${bestMandi.mandiName}, which is currently ${bestMandi.trend}.`,
      visionData?.hasSigns
        ? `Crop Health Alert: Visible signs of "${visionData.diseaseOrStress}" detected with ${visionData.confidenceLevel} confidence. Observation: ${visionData.description}`
        : `Crop Health: The uploaded plant sample of ${cropName} appears healthy with no major visible distress, diseases, or pest damage.`
    ];

    const actionPlan: [string, string, string] = [
      weatherData.temperature > 35 
        ? `Irrigate the field during early morning or late evening hours to protect ${cropName} from heat stress.`
        : weatherData.rainfall 
          ? `Rain is present. Ensure proper field drainage to prevent waterlogging and root rot.`
          : `Maintain optimal soil moisture. Next watering cycle should be light.`,
      visionData?.hasSigns
        ? `Treatment Plan: Spray recommended organic or chemical solution for "${visionData.diseaseOrStress}" immediately. Consult a local expert for the exact dosage.`
        : `Nutrient Spray: Apply a balanced micronutrient spray or organic liquid manure to promote vigorous vegetative growth.`,
      bestMandi.trend === 'up'
        ? `Selling Advice: Mandi prices at ${bestMandi.mandiName} are rising. If harvest is ready, target sale within this week for higher profits.`
        : `Selling Advice: Mandi rates are ${bestMandi.trend}. Consider storing non-perishable stocks or checking nearby alternatives for better returns.`
    ];

    return { findings, actionPlan };
  }
}
