'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Word } from '@/lib/types';
import Image from 'next/image';

interface WordCardProps {
  word: Word;
  onSwipe: (remembered: boolean) => void;
  onDragChange?: (x: number) => void;
}

export function WordCard({ word, onSwipe, onDragChange }: WordCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  
  const handleDragEnd = (_: any, info: any) => {
    if (Math.abs(info.offset.x) > 100) {
      setIsExiting(true);
      const remembered = info.offset.x > 0;
      
      // Задержка перед вызовом onSwipe для плавной анимации
      setTimeout(() => {
        onSwipe(remembered);
        setIsExiting(false);
        setIsFlipped(false);
        // Сброс позиции для следующей карточки
        if (onDragChange) {
          onDragChange(0);
        }
      }, 300);
    } else {
      // Если свайп не завершён, сбрасываем позицию
      if (onDragChange) {
        onDragChange(0);
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={word.id}
        className="absolute w-full cursor-grab active:cursor-grabbing px-4 sm:px-0"
        style={{ x, rotate, opacity }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDrag={(_, info) => {
          if (onDragChange) {
            onDragChange(x.get());
          }
        }}
        onDragEnd={handleDragEnd}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ 
          scale: 0.8, 
          opacity: 0,
          transition: { duration: 0.3 }
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
      <Card 
        className="w-full h-[350px] sm:h-[400px] flex items-center justify-center p-6 sm:p-8 bg-gradient-to-br from-blue-50/90 to-indigo-50/90 dark:from-gray-800/90 dark:to-gray-900/90 border-2 shadow-xl cursor-pointer select-none touch-none relative"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className="text-center w-full">
          {!isFlipped ? (
            <div className="space-y-3 sm:space-y-4">
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Слово</p>
              {word.imageUrl && (
                <div className="flex justify-center mb-3">
                  <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-lg overflow-hidden shadow-lg">
                    <Image
                      src={word.imageUrl}
                      alt={word.front}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                </div>
              )}
              <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 break-words px-2">{word.front}</p>
              <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500 mt-6 sm:mt-8">Нажмите, чтобы увидеть перевод</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Перевод</p>
              {word.imageUrl && (
                <div className="flex justify-center mb-3">
                  <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-lg overflow-hidden shadow-lg">
                    <Image
                      src={word.imageUrl}
                      alt={word.back}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                </div>
              )}
              <p className="text-3xl sm:text-4xl font-bold text-indigo-600 dark:text-indigo-400 break-words px-2">{word.back}</p>
              {word.description && (
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-3 sm:mt-4 italic px-4">
                  {word.description}
                </p>
              )}
              <div className="mt-6 sm:mt-8 text-xs text-gray-400 space-y-1">
                <p>Правильно: {word.correctCount} | Неправильно: {word.wrongCount}</p>
                <p>Интервал: {word.interval} дней</p>
              </div>
            </div>
          )}
        </div>

        {/* Индикаторы свайпа */}
        <motion.div
          className="absolute top-4 sm:top-8 left-4 sm:left-8 text-4xl sm:text-6xl font-bold text-red-500 opacity-0"
          style={{
            opacity: useTransform(x, [-200, -50, 0], [1, 0.5, 0]),
          }}
        >
          ❌
        </motion.div>
        <motion.div
          className="absolute top-4 sm:top-8 right-4 sm:right-8 text-4xl sm:text-6xl font-bold text-green-500 opacity-0"
          style={{
            opacity: useTransform(x, [0, 50, 200], [0, 0.5, 1]),
          }}
        >
          ✓
        </motion.div>
      </Card>
      </motion.div>
    </AnimatePresence>
  );
}

