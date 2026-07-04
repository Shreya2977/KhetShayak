'use client';

import React from 'react';
import styles from './ReportCard.module.css';
import { WeatherData, MandiPrice, PlantAnalysis, AdvisoryReport } from '../types';

interface ReportCardProps {
  cropName: string;
  district: string;
  weather: WeatherData;
  mandi: MandiPrice[];
  vision: PlantAnalysis | null;
  advisory: AdvisoryReport;
  language: 'en' | 'hi';
}

const UI_TEXT = {
  en: {
    weatherTitle: 'Weather Forecast',
    mandiTitle: 'Mandi Market Prices',
    healthTitle: 'Plant Health Diagnosis',
    reportTitle: 'AI Agronomic Advisory',
    findingsTitle: 'Key Findings',
    actionsTitle: 'Prioritized Action Plan',
    humidityLabel: 'Humidity',
    rainLabel: 'Rainfall',
    healthyText: 'Healthy / No signs of stress',
    unhealthyText: 'Disease / Stress Signs Detected',
    confidenceLabel: 'Confidence',
    noPhotoText: 'No photo uploaded for pest/disease scanning.',
    priceTrendStable: 'Stable',
    priceTrendUp: 'Rising',
    priceTrendDown: 'Falling',
  },
  hi: {
    weatherTitle: 'मौसम पूर्वानुमान',
    mandiTitle: 'मंडी बाजार भाव',
    healthTitle: 'पौधे का स्वास्थ्य निदान',
    reportTitle: 'एआई कृषि रिपोर्ट कार्ड',
    findingsTitle: 'मुख्य निष्कर्ष',
    actionsTitle: 'प्राथमिकता कार्य योजना',
    humidityLabel: 'नमी (आर्द्रता)',
    rainLabel: 'वर्षा',
    healthyText: 'स्वस्थ / कोई रोग नहीं',
    unhealthyText: 'रोग / तनाव के लक्षण मिले',
    confidenceLabel: 'विश्वसनीयता',
    noPhotoText: 'बीमारी की जांच के लिए कोई फोटो अपलोड नहीं की गई।',
    priceTrendStable: 'स्थिर',
    priceTrendUp: 'तेजी (बढ़ रहा है)',
    priceTrendDown: 'मंदी (घट रहा है)',
  }
};

export default function ReportCard({
  cropName,
  district,
  weather,
  mandi,
  vision,
  advisory,
  language
}: ReportCardProps) {
  const t = UI_TEXT[language];
  const dateStr = new Date().toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return '▲';
      case 'down': return '▼';
      default: return '●';
    }
  };

  const getTrendClass = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return styles.trendUp;
      case 'down': return styles.trendDown;
      default: return styles.trendStable;
    }
  };

  const getTrendText = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return t.priceTrendUp;
      case 'down': return t.priceTrendDown;
      default: return t.priceTrendStable;
    }
  };

  return (
    <div className={styles.reportCard}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <h2>{cropName} Advisory Report</h2>
          <p>{district} District, India</p>
        </div>
        <div className={styles.timestamp}>
          📅 {dateStr}
        </div>
      </div>

      {/* Grid containing Weather, Mandi, and Plant Vision */}
      <div className={styles.grid}>
        
        {/* Weather Segment */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span>🌤️</span> {t.weatherTitle}
          </h3>
          <div className={styles.weatherDetail}>
            <div className={styles.temp}>{weather.temperature}°C</div>
            <div className={styles.weatherStats}>
              <div style={{ textTransform: 'capitalize', fontWeight: 600 }}>{weather.description}</div>
              <div>{t.humidityLabel}: {weather.humidity}%</div>
              <div>{t.rainLabel}: {weather.rainfall ? `${weather.rainfall} mm` : language === 'hi' ? 'कोई वर्षा नहीं' : 'No Rain'}</div>
            </div>
          </div>
        </div>

        {/* Mandi Price List Segment */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span>💰</span> {t.mandiTitle}
          </h3>
          <div className={styles.priceList}>
            {mandi.map((item, idx) => (
              <div key={idx} className={styles.priceRow}>
                <span className={styles.priceMandiName}>{item.mandiName}</span>
                <span className={styles.priceValue}>
                  ₹{item.pricePerQuintal}
                  <span className={`${styles.trendIcon} ${getTrendClass(item.trend)}`} title={getTrendText(item.trend)}>
                    {getTrendIcon(item.trend)} {getTrendText(item.trend)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Plant Photo Scan Segment */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <span>🔍</span> {t.healthTitle}
          </h3>
          <div className={styles.visionAnalysis}>
            {vision ? (
              <>
                <span className={`${styles.healthBadge} ${vision.hasSigns ? styles.badgeUnhealthy : styles.badgeHealthy}`}>
                  {vision.hasSigns ? t.unhealthyText : t.healthyText}
                </span>
                
                {vision.hasSigns && (
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '0.2rem' }}>
                      {vision.diseaseOrStress}
                    </div>
                    {vision.confidenceLevel && (
                      <span className={styles.confidenceBadge}>
                        {t.confidenceLabel}: {vision.confidenceLevel}
                      </span>
                    )}
                  </div>
                )}
                
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-dark)', marginTop: '0.25rem' }}>
                  {vision.description}
                </p>
              </>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', fontStyle: 'italic', textAlign: 'center', margin: 'auto' }}>
                {t.noPhotoText}
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Synthesis Section: Findings and Action Plan */}
      <div className={styles.synthesisWrapper}>
        
        {/* Key Findings */}
        <div>
          <h3 className={styles.synthesisHeader}>
            <span>📋</span> {t.findingsTitle}
          </h3>
          <div className={styles.findingsContainer}>
            {advisory.findings.map((finding, idx) => (
              <div key={idx} className={styles.findingItem}>
                <span className={styles.findingNumber}>0{idx + 1}</span>
                <p className={styles.findingText}>{finding}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Plan */}
        <div>
          <h3 className={styles.synthesisHeader}>
            <span>🚀</span> {t.actionsTitle}
          </h3>
          <div className={styles.actionPlanContainer}>
            {advisory.actionPlan.map((action, idx) => {
              const priorityBadges = [styles.badgeP1, styles.badgeP2, styles.badgeP3];
              const priorityLabels = {
                en: ['Priority 1', 'Priority 2', 'Priority 3'],
                hi: ['प्राथमिकता 1', 'प्राथमिकता 2', 'प्राथमिकता 3']
              };
              
              return (
                <div key={idx} className={styles.actionItem}>
                  <div className={`${styles.actionBadge} ${priorityBadges[idx]}`}>
                    {idx + 1}
                  </div>
                  <div className={styles.actionContent}>
                    <span className={styles.actionTitle}>{priorityLabels[language][idx]}</span>
                    <p className={styles.actionText}>{action}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
