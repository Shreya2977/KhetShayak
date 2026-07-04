# 🌱 KhetSahayak (खेत सहायक) - AI Agronomy Advisor

**KhetSahayak** is a Next.js-based web application designed to provide AI-driven agronomy advice to smallholder farmers in India. By combining live weather forecasts, regional market (mandi) pricing, and AI-powered computer vision for plant health diagnosis, KhetSahayak generates clear, action-oriented advisory report cards in both English and Hindi.

---

## 🚀 Key Features

*   **Dual-Language Interface (English & हिन्दी):** Switch seamlessly between English and Hindi, with all synthesized insights, weather forecasts, and market trends presented in the selected language.
*   **Weather Insights:** Integrates with the OpenWeatherMap API to retrieve current temperature, humidity, rainfall, and sky conditions for the farmer's specific district, with a realistic fallback simulator for offline/local development.
*   **Mandi Price Lookup:** Retrieves regional mandi prices and trends (rising, falling, or stable) for popular Indian crops (Wheat, Paddy, Onion, Tomato, Potato, Cotton) using local price data.
*   **Leaf Disease Scanning:** Allows farmers to upload or capture a photo of a crop plant leaf. Using the `gemini-2.5-flash` model, KhetSahayak analyzes the image to detect visible symptoms of disease, pests, or nutrient stress with a specified confidence level.
*   **Synthesized Advisory Report Card:** Generates a unified advisory card consisting of:
    *   **Exactly 3 Key Findings** (summarizing weather, market trends, and crop health).
    *   **Exactly 3 Prioritized Actions** (sequential, actionable recommendations tailored to the farmer's conditions).
*   **Model Context Protocol (MCP) Server:** Features a built-in MCP server (`mcp-server/mandi-server.ts`) that exposes crop pricing tools (`get_mandi_prices`, `list_available_crops`) to AI agents and external clients.
*   **Rate Limiting & Security:**
    *   **Input Sanitization:** Cleans inputs to prevent injection attacks while maintaining full Unicode support for regional languages.
    *   **Image Validation:** Validates image file type (JPEG, PNG, WebP) and size (limit of 5MB) on upload.
    *   **Rate Limiter:** Built-in in-memory rate limiting (10 requests per IP per minute) to protect upstream API usage.

---

## 🛠️ Technology Stack

*   **Frontend & API Router:** Next.js 16 (App Router)
*   **Language:** TypeScript
*   **AI/LLM Integration:** `@google/genai` (SDK version `2.9.0`) using the `gemini-2.5-flash` model
*   **Styling:** CSS Modules (Vanilla CSS) and Tailwind CSS
*   **MCP Integration:** `@modelcontextprotocol/sdk`
*   **Validation:** Zod

---

## 📦 Project Structure

```text
khetshayak/
├── data/
│   └── mandi_prices.json      # Local database of mandi prices and trends
├── mcp-server/
│   └── mandi-server.ts       # Model Context Protocol (MCP) server
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── advisory/
│   │   │       └── route.ts  # Main API entry point (Rate limit + Sanitization + Orchestration)
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Base root layout
│   │   └── page.tsx          # Homepage view (language toggle & query forms)
│   ├── components/
│   │   ├── AdvisoryForm.tsx  # Input form for Crop, District, and Image upload
│   │   ├── Loader.tsx        # Custom agricultural animated loading spinner
│   │   └── ReportCard.tsx    # Dual-language result presentation card
│   ├── lib/
│   │   ├── env.ts            # Validated environment loader
│   │   ├── mandi.ts          # Mandi price database lookup and generator
│   │   ├── sanitize.ts       # Input sanitizer & image validator
│   │   ├── synthesis.ts      # Gemini report synthesis coordinator
│   │   ├── vision.ts         # Gemini Vision image analyzer
│   │   └── weather.ts        # OpenWeather API integration
│   └── types/
│       └── index.ts          # Core TypeScript interface definitions
├── Dockerfile                # Multi-stage production Docker configuration
├── .env.example              # Development environment variables template
└── next.config.ts            # Next.js configurations (configured for standalone builds)
```

---

## ⚙️ Setup and Configuration

### Prerequisites
*   Node.js 20+
*   npm or yarn

### 1. Environment Configuration
Create a `.env.local` file in the root directory by copying the example template:
```bash
cp .env.example .env.local
```

Populate the required environment variables:
```ini
# OpenWeatherMap API Key (used to fetch current regional weather)
OPENWEATHER_API_KEY=your_openweather_api_key_here

# Gemini API Key (used for plant leaf disease analysis and report synthesis)
GEMINI_API_KEY=your_gemini_api_key_here
```
> **Note:** If either API key is missing during development, KhetSahayak will fall back to simulating realistic local mock data.

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🤖 Mandi Prices MCP Server

The project contains a standalone Model Context Protocol (MCP) server that exposes Indian mandi market data. This allows LLM agents (like Antigravity) to query local crop prices.

### Available Tools
1.  `get_mandi_prices`: Returns sorted market prices (highest first) across 5 major mandis for a given crop.
2.  `list_available_crops`: Returns a list of all crops currently tracked in the database.

### Start the MCP Server
```bash
npm run mcp:mandi
```
The server runs on `stdio` transport and is ready to be configured in your favorite MCP client.

---

## 🐳 Docker Deployment

KhetSahayak is configured to support lightweight, multi-stage production Docker containers using Next.js **standalone** output tracing.

### 1. Build the Docker Image
```bash
docker build -t khetshayak .
```

### 2. Run the Container
```bash
docker run -p 3000:3000 --env OPENWEATHER_API_KEY="your_key" --env GEMINI_API_KEY="your_key" khetshayak
```
The application will run on port `3000`.
