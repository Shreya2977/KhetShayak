'use client';

import React, { useState, useRef } from 'react';
import styles from './AdvisoryForm.module.css';

interface AdvisoryFormProps {
  onSubmit: (data: {
    cropName: string;
    district: string;
    photo?: string;
    photoType?: string;
  }) => void;
  language: 'en' | 'hi';
}

const translations = {
  en: {
    title: 'New Agronomy Query',
    cropLabel: 'Select or Type Crop Name',
    cropPlaceholder: 'e.g. Wheat, Tomato, Cotton...',
    districtLabel: 'Enter District Name',
    districtPlaceholder: 'e.g. Khanna, Kolar, Indore...',
    photoLabel: 'Upload Leaf/Plant Image (Optional)',
    photoText: 'Drag & drop or click to upload photo',
    photoSubtext: 'Recommended for instant pest/disease scanning',
    submitText: 'Generate AI Report Card',
    submittingText: 'Processing data...',
    cropSuggestionHeader: 'Suggested Crops',
  },
  hi: {
    title: 'नई कृषि पूछताछ',
    cropLabel: 'फसल का नाम चुनें या लिखें',
    cropPlaceholder: 'जैसे: गेहूं, टमाटर, कपास...',
    districtLabel: 'जिला का नाम दर्ज करें',
    districtPlaceholder: 'जैसे: खन्ना, कोलार, इंदौर...',
    photoLabel: 'पत्ते/पौधे की फोटो अपलोड करें (वैकल्पिक)',
    photoText: 'फ़ोटो अपलोड करने के लिए खींचें और छोड़ें या क्लिक करें',
    photoSubtext: 'बीमारी और तनाव की सटीक जांच के लिए अनुशंसित',
    submitText: 'एआई रिपोर्ट कार्ड प्राप्त करें',
    submittingText: 'प्रक्रिया चल रही है...',
    cropSuggestionHeader: 'सुझाई गई फसलें',
  }
};

const suggestedCrops = ['Wheat', 'Paddy', 'Onion', 'Tomato', 'Potato', 'Cotton'];

export default function AdvisoryForm({ onSubmit, language }: AdvisoryFormProps) {
  const [cropName, setCropName] = useState('');
  const [district, setDistrict] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [photoType, setPhotoType] = useState<string | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = translations[language];

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert(language === 'hi' ? 'कृपया केवल छवि (Image) फ़ाइल ही चुनें।' : 'Please upload an image file.');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert(language === 'hi' ? 'छवि का आकार 5MB से कम होना चाहिए।' : 'Image size must be smaller than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
        setPhotoType(file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim()) return;
    if (!district.trim()) return;

    onSubmit({
      cropName: cropName.trim(),
      district: district.trim(),
      photo,
      photoType
    });
  };

  const clearPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhoto(undefined);
    setPhotoType(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form className={styles.formCard} onSubmit={handleSubmit}>
      <h2 className={styles.formTitle}>
        <span>🌾</span> {t.title}
      </h2>

      {/* Crop Name */}
      <div className={styles.formGroup}>
        <label className={styles.label}>{t.cropLabel}</label>
        <input
          type="text"
          list="crops-list"
          value={cropName}
          onChange={(e) => setCropName(e.target.value)}
          placeholder={t.cropPlaceholder}
          className={styles.inputField}
          required
        />
        <datalist id="crops-list">
          {suggestedCrops.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      {/* District */}
      <div className={styles.formGroup}>
        <label className={styles.label}>{t.districtLabel}</label>
        <input
          type="text"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder={t.districtPlaceholder}
          className={styles.inputField}
          required
        />
      </div>

      {/* Image Upload */}
      <div className={styles.formGroup}>
        <label className={styles.label}>{t.photoLabel}</label>
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
          className="hidden"
          style={{ display: 'none' }}
          accept="image/*"
        />
        
        {photo ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
            <div className={styles.previewContainer}>
              <img src={photo} alt="Preview" className={styles.previewImage} />
              <button type="button" className={styles.removeButton} onClick={clearPhoto} title="Remove image">
                &times;
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`${styles.fileDropzone} ${dragActive ? styles.fileDropzoneActive : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className={styles.uploadIcon}>📷</div>
            <div className={styles.uploadText}>{t.photoText}</div>
            <div className={styles.uploadSubtext}>{t.photoSubtext}</div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <button type="submit" className={styles.submitButton}>
        <span>🪄</span> {t.submitText}
      </button>
    </form>
  );
}
