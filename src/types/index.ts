export interface WeatherData {
  temperature: number;
  description: string;
  humidity: number;
  rainfall: number | null;
}

export interface MandiPrice {
  mandiName: string;
  pricePerQuintal: number;
  trend: 'up' | 'down' | 'stable';
}

export interface PlantAnalysis {
  hasSigns: boolean;
  diseaseOrStress: string | null;
  confidenceLevel: 'High' | 'Medium' | 'Low' | null;
  description: string;
}

export interface AdvisoryReport {
  findings: [string, string, string];
  actionPlan: [string, string, string];
}

export interface AdvisoryRequest {
  cropName: string;
  district: string;
  photo?: string; // base64 string
  photoType?: string; // mimeType, e.g. "image/jpeg"
  language: 'en' | 'hi';
}
