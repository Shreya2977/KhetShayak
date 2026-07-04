'use client';

import React, { useEffect, useState } from 'react';
import styles from './Loader.module.css';

interface LoaderProps {
  language: 'en' | 'hi';
}

const statusMessages = {
  en: [
    'Reading crop details...',
    'Fetching district weather forecast...',
    'Analyzing market (mandi) prices...',
    'Scanning crop image for visible stress...',
    'Synthesizing agronomic recommendations...'
  ],
  hi: [
    'फसल का विवरण पढ़ा जा रहा है...',
    'जिले के मौसम का पूर्वानुमान लिया जा रहा है...',
    'स्थानीय मंडी भावों का मिलान किया जा रहा है...',
    'पौधे की फोटो में बीमारी जांची जा रही है...',
    'अंतिम कृषि सलाह रिपोर्ट तैयार की जा रही है...'
  ]
};

export default function Loader({ language }: LoaderProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const messages = statusMessages[language];

  useEffect(() => {
    // Cycle messages every 2.2 seconds
    const msgInterval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2200);

    // Increment progress bar smoothly
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95; // hold at 95% until complete
        return prev + 1;
      });
    }, 150);

    return () => {
      clearInterval(msgInterval);
      clearInterval(progressInterval);
    };
  }, [messages.length]);

  return (
    <div className={styles.loaderOverlay}>
      <div className={styles.loaderContent}>
        <div className={styles.sproutContainer}>
          <div className={styles.spinner}></div>
          <span className={styles.sproutIcon} role="img" aria-label="sprout">🌱</span>
        </div>
        <h3 className={styles.title}>
          {language === 'hi' ? 'खेत सहायक AI' : 'KhetSahayak AI'}
        </h3>
        <p className={styles.subtitle} key={msgIndex}>
          {messages[msgIndex]}
        </p>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
