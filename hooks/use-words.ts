'use client';

import { useState, useEffect } from 'react';
import { Word } from '@/lib/types';
import { createWord, calculateNextReview, getWordsForReview } from '@/lib/spaced-repetition';

const STORAGE_KEY = 'words-app-data';

export function useWords() {
  const [words, setWords] = useState<Word[]>([]);
  const [reviewWords, setReviewWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Загрузка из localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setWords(data);
        setReviewWords(getWordsForReview(data));
      } catch (e) {
        console.error('Ошибка загрузки данных:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
      setReviewWords(getWordsForReview(words));
    }
  }, [words, isLoaded]);

  const addWord = (front: string, back: string, description?: string, imageUrl?: string) => {
    const newWord = createWord(front, back, description, imageUrl);
    setWords(prev => [...prev, newWord]);
  };

  const updateWord = (id: string, updates: Partial<Word>) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const handleSwipe = (remembered: boolean) => {
    if (reviewWords.length === 0) return;

    const currentWord = reviewWords[currentIndex];
    const updatedWord = calculateNextReview(currentWord, remembered);

    setWords(prev => prev.map(w => w.id === currentWord.id ? updatedWord : w));
    
    // Переходим к следующей карточке
    if (currentIndex < reviewWords.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const resetProgress = () => {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс?')) {
      setWords([]);
      setReviewWords([]);
      setCurrentIndex(0);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const deleteWord = (id: string) => {
    setWords(prev => prev.filter(w => w.id !== id));
    setCurrentIndex(0);
  };

  const getCurrentWord = () => {
    if (reviewWords.length === 0) return null;
    return reviewWords[currentIndex % reviewWords.length];
  };

  return {
    words,
    reviewWords,
    currentWord: getCurrentWord(),
    totalWords: words.length,
    wordsToReview: reviewWords.filter(w => w.nextReview <= Date.now()).length,
    addWord,
    updateWord,
    handleSwipe,
    resetProgress,
    deleteWord,
    isLoaded,
  };
}

