import { NextResponse } from 'next/server';
import { getWeatherData } from '../../../lib/weather';
import { getMandiPrices } from '../../../lib/mandi';
import { analyzePlantPhoto } from '../../../lib/vision';
import { synthesizeAdvisory } from '../../../lib/synthesis';
import { AdvisoryRequest } from '../../../types';
import { sanitizeCropName, sanitizeLocation } from '../../../lib/sanitize';

// In-memory rate limiting map
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export async function POST(request: Request) {
  try {
    // Rate Limiting (10 requests per IP per minute)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.headers.get('x-real-ip') || 
               '127.0.0.1';
    
    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxRequests = 10;

    // Clean up expired rate limit entries to prevent memory leaks
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }

    const limit = rateLimitMap.get(ip);
    if (!limit) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    } else {
      if (now > limit.resetTime) {
        limit.count = 1;
        limit.resetTime = now + windowMs;
      } else {
        limit.count++;
        if (limit.count > maxRequests) {
          return NextResponse.json(
            { error: 'Too many requests. Please try again later.' },
            { 
              status: 429,
              headers: {
                'Retry-After': Math.ceil((limit.resetTime - now) / 1000).toString()
              }
            }
          );
        }
      }
    }

    const body: AdvisoryRequest = await request.json();
    const { cropName: rawCropName, district: rawDistrict, photo, photoType, language = 'en' } = body;

    // Sanitize inputs
    const cropName = rawCropName ? sanitizeCropName(rawCropName) : '';
    const district = rawDistrict ? sanitizeLocation(rawDistrict) : '';

    // Validation
    if (!cropName) {
      return NextResponse.json({ error: 'Crop name is required.' }, { status: 400 });
    }
    if (!district) {
      return NextResponse.json({ error: 'District is required.' }, { status: 400 });
    }

    console.log(`[API] Processing advisory request for crop: ${cropName}, district: ${district}, lang: ${language}`);

    // Run weather and mandi tasks concurrently
    const weatherPromise = getWeatherData(district.trim());
    const mandiPromise = getMandiPrices(cropName.trim());

    // Process photo if present
    let visionResult = null;
    if (photo) {
      let base64Data = photo;
      let mime = photoType || 'image/jpeg';

      // Strip base64 header if present (e.g., "data:image/png;base64,...")
      if (photo.startsWith('data:')) {
        const parts = photo.split(';base64,');
        if (parts.length === 2) {
          mime = parts[0].replace('data:', '');
          base64Data = parts[1];
        }
      }

      console.log(`[API] Launching vision analysis with mime: ${mime}`);
      visionResult = await analyzePlantPhoto(base64Data, mime, cropName.trim());
    }

    const [weatherResult, mandiResult] = await Promise.all([weatherPromise, mandiPromise]);

    console.log('[API] Gathering data complete. Initiating synthesis step.');
    
    // Synthesize the output
    const advisoryReport = await synthesizeAdvisory(
      cropName.trim(),
      district.trim(),
      weatherResult,
      mandiResult,
      visionResult,
      language
    );

    return NextResponse.json({
      success: true,
      weather: weatherResult,
      mandi: mandiResult,
      vision: visionResult,
      advisory: advisoryReport
    });

  } catch (error) {
    console.error('[API] Error processing advisory:', error);
    const errorMessage = (error instanceof Error ? error.message : null) || 'An error occurred while generating the advisory report.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
