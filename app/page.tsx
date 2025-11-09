'use client';

import { useState } from 'react';
import { useWords } from '@/hooks/use-words';
import { WordCard } from '@/components/word-card';
import { AddWordDialog } from '@/components/add-word-dialog';
import { WordsTable } from '@/components/words-table';
import { Button } from '@/components/ui/button';
import { BookOpen, Table, RotateCcw, TrendingUp } from 'lucide-react';

export default function Home() {
  const [view, setView] = useState<'study' | 'table'>('study');
  const [dragX, setDragX] = useState(0);
  const {
    words,
    reviewWords,
    currentWord,
    totalWords,
    wordsToReview,
    addWord,
    updateWord,
    handleSwipe,
    resetProgress,
    deleteWord,
    isLoaded,
  } = useWords();

  // Вычисляем цвет фона на основе dragX
  const getBackgroundColor = () => {
    if (Math.abs(dragX) < 5) return 'linear-gradient(to bottom right, rgb(238 242 255), rgb(255 255 255), rgb(250 245 255))';
    
    if (dragX < 0) {
      // Красный для "не знаю" (влево)
      const intensity = Math.min(Math.abs(dragX) / 150, 1);
      const alpha = intensity * 0.2;
      return `rgba(239, 68, 68, ${alpha})`;
    } else {
      // Зелёный для "знаю" (вправо)
      const intensity = Math.min(dragX / 150, 1);
      const alpha = intensity * 0.2;
      return `rgba(34, 197, 94, ${alpha})`;
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen transition-all duration-75"
      style={{ 
        background: getBackgroundColor(),
      }}
    >
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-6xl">
        {/* Заголовок */}
        <div className="text-center mb-4 sm:mb-8">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2">
            <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">
              Изучение Слов
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 px-4">
            Свайпайте влево (не знаю) или вправо (знаю)
          </p>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 sm:p-4 shadow-md border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-1 sm:gap-2 mb-1">
              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400" />
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Всего</p>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{totalWords}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 sm:p-4 shadow-md border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-1 sm:gap-2 mb-1">
              <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 dark:text-green-400" />
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Повтор</p>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{wordsToReview}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 sm:p-4 shadow-md border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-1 sm:gap-2 mb-1">
              <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600 dark:text-purple-400" />
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Очередь</p>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{reviewWords.length}</p>
          </div>
        </div>

        {/* Переключатель вида */}
        <div className="flex gap-2 mb-4 sm:mb-6 justify-center">
          <Button
            variant={view === 'study' ? 'default' : 'outline'}
            onClick={() => setView('study')}
            className="gap-1 sm:gap-2 text-sm sm:text-base h-9 sm:h-10"
          >
            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Изучение</span>
            <span className="xs:hidden">Учить</span>
          </Button>
          <Button
            variant={view === 'table' ? 'default' : 'outline'}
            onClick={() => setView('table')}
            className="gap-1 sm:gap-2 text-sm sm:text-base h-9 sm:h-10"
          >
            <Table className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Таблица слов</span>
            <span className="xs:hidden">Слова</span>
          </Button>
        </div>

        {/* Контент */}
        {view === 'study' ? (
          <div className="space-y-4 sm:space-y-6">
            {/* Карточки */}
            <div className="relative h-[350px] sm:h-[450px] flex items-center justify-center">
              {currentWord && (
                <WordCard
                  key={currentWord.id}
                  word={currentWord}
                  onSwipe={handleSwipe}
                  onDragChange={setDragX}
                />
              )}
              {!currentWord && (
                <div className="text-center p-6 sm:p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 mx-4">
                  <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    {totalWords === 0 ? 'Нет слов для изучения' : 'Все слова повторены!'}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4">
                    {totalWords === 0 
                      ? 'Добавьте первое слово, чтобы начать изучение'
                      : 'Отличная работа! Возвращайтесь позже для повторения'
                    }
                  </p>
                </div>
              )}
            </div>

            {/* Подсказка по свайпам */}
            {currentWord && (
              <div className="flex items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center text-base sm:text-lg">
                    ←
                  </div>
                  <span>Не знаю</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <span>Знаю</span>
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-base sm:text-lg">
                    →
                  </div>
                </div>
              </div>
            )}

            {/* Кнопки действий */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4">
              <AddWordDialog onAddWord={addWord} />
              {totalWords > 0 && (
                <Button
                  variant="outline"
                  onClick={resetProgress}
                  className="gap-2 w-full sm:w-auto"
                  size="lg"
                >
                  <RotateCcw className="w-4 h-4" />
                  Сбросить прогресс
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 shadow-md border border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Таблица слов
                </h2>
                <AddWordDialog onAddWord={addWord} />
              </div>
              <WordsTable 
                words={words} 
                onUpdateWord={updateWord}
                onDeleteWord={deleteWord} 
              />
            </div>

            {totalWords > 0 && (
              <div className="flex justify-center px-4">
                <Button
                  variant="outline"
                  onClick={resetProgress}
                  className="gap-2 w-full sm:w-auto"
                >
                  <RotateCcw className="w-4 h-4" />
                  Сбросить весь прогресс
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Футер */}
        <div className="mt-8 sm:mt-12 text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 px-4">
          <p>Приложение для изучения слов с интервальными повторениями</p>
          <p className="mt-1">Свайпайте карточки • Работает офлайн • Данные хранятся локально</p>
        </div>
      </div>
    </div>
  );
}
