// src/aiService.ts

import Sentiment from 'sentiment';

// Sentiment analizcısını bir kere oluşturuyoruz
const sentiment = new Sentiment();

/**
 * Verilen metni analiz eder ve "positive", "negative" veya "neutral" döndürür.
 * Roadmap'deki kural: > 1 pozitif, < -1 negatif.
 * @param text Analiz edilecek günlük metni
 * @returns {string} Ruh Hali ("positive", "negative", "neutral")
 */
export function analyzeMood(text: string): string {
  // Metin boşsa veya sadece boşluk varsa, nötr kabul et
  if (!text.trim()) {
    return "neutral";
  }

  const analysis = sentiment.analyze(text);

  // Skoru eşik değerlere göre sınıflandır
  if (analysis.score > 1) {
    return "positive";
  }
  
  if (analysis.score < -1) {
    return "negative";
  }

  // Eşiklerin arasındaysa (örn: -1, 0, 1) nötr'dür
  return "neutral";
}