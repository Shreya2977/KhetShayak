const openWeatherApiKey = process.env.OPENWEATHER_API_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

// Skip validation during Next.js production build phase to prevent build failure when keys are absent.
if (process.env.NEXT_PHASE !== 'phase-production-build') {
  if (!openWeatherApiKey) {
    throw new Error('Required environment variable OPENWEATHER_API_KEY is missing');
  }

  if (!geminiApiKey) {
    throw new Error('Required environment variable GEMINI_API_KEY is missing');
  }
}

export const env = {
  openWeatherApiKey: openWeatherApiKey || '',
  geminiApiKey: geminiApiKey || '',
};
