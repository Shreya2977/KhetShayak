'use client';

import React, { useState } from 'react';
import styles from './page.module.css';
import AdvisoryForm from '../components/AdvisoryForm';
import ReportCard from '../components/ReportCard';
import Loader from '../components/Loader';
import { WeatherData, MandiPrice, PlantAnalysis, AdvisoryReport } from '../types';

interface QueryResult {
  weather: WeatherData;
  mandi: MandiPrice[];
  vision: PlantAnalysis | null;
  advisory: AdvisoryReport;
  cropName: string;
  district: string;
}

const translations = {
  en: {
    heroTitle: 'Your AI Agronomy Advisor',
    heroSubtitle: 'Instant weather forecast, local market prices, and leaf disease scanning for smallholder farmers in India.',
    appTitle: 'KhetSahayak',
    appTagline: 'AI Agronomy Advisor',
    backButton: '← New Query',
    errorTitle: 'Query Error',
    errorMessage: 'Unable to process query. Please check your network and try again.',
  },
  hi: {
    heroTitle: 'आपका एआई कृषि सलाहकार',
    heroSubtitle: 'भारतीय छोटे किसानों के लिए मौसम पूर्वानुमान, स्थानीय मंडी भाव, और पत्ती रोग स्कैनिंग की तुरंत सुविधा।',
    appTitle: 'खेत सहायक AI',
    appTagline: 'स्मार्ट खेती, उन्नत किसान',
    backButton: '← नई पूछताछ करें',
    errorTitle: 'त्रुटि (Error)',
    errorMessage: 'सलाह रिपोर्ट प्राप्त करने में असमर्थ। कृपया नेटवर्क की जांच करें और पुनः प्रयास करें।',
  }
};

export default function Home() {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);

  const t = translations[language];

  const handleFormSubmit = async (formData: {
    cropName: string;
    district: string;
    photo?: string;
    photoType?: string;
  }) => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/advisory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cropName: formData.cropName,
          district: formData.district,
          photo: formData.photo,
          photoType: formData.photoType,
          language
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error');
      }

      const data = await response.json();

      setResult({
        weather: data.weather,
        mandi: data.mandi,
        vision: data.vision,
        advisory: data.advisory,
        cropName: formData.cropName,
        district: formData.district
      });
    } catch (error) {
      console.error('[Frontend] Submit error:', error);
      alert(t.errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleLang = () => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  return (
    <div className={styles.mainContainer}>
      {/* Top Navbar */}
      <nav className={styles.topNavbar}>
        <div className={styles.brand}>
          <span className={styles.logoSprout}>🌱</span>
          <div>
            <h1 className={styles.logoText}>{t.appTitle}</h1>
            <span className={styles.brandTagline}>{t.appTagline}</span>
          </div>
        </div>

        <div className={styles.controlGroup}>
          {/* Custom English/Hindi toggle slider */}
          <div className={styles.toggleWrapper} onClick={handleToggleLang}>
            <div 
              className={styles.toggleSlider} 
              style={{ transform: language === 'hi' ? 'translateX(64px)' : 'translateX(0px)' }}
            ></div>
            <span className={`${styles.toggleLang} ${language === 'en' ? styles.activeLang : styles.inactiveLang}`}>
              English
            </span>
            <span className={`${styles.toggleLang} ${language === 'hi' ? styles.activeLang : styles.inactiveLang}`}>
              हिन्दी
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className={styles.contentArea}>
        {isLoading && <Loader language={language} />}

        {!result ? (
          <>
            <header className={styles.heroSection}>
              <h1>{t.heroTitle}</h1>
              <p>{t.heroSubtitle}</p>
            </header>
            <AdvisoryForm onSubmit={handleFormSubmit} language={language} />
          </>
        ) : (
          <>
            <button 
              className={styles.backBtn}
              onClick={() => setResult(null)}
            >
              {t.backButton}
            </button>
            <ReportCard 
              cropName={result.cropName}
              district={result.district}
              weather={result.weather}
              mandi={result.mandi}
              vision={result.vision}
              advisory={result.advisory}
              language={language}
            />
          </>
        )}
      </div>
    </div>
  );
}
