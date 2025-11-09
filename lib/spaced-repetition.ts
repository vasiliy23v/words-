import { Word } from './types';

// Упрощенный алгоритм интервальных повторений (по мотивам SM-2)
export function calculateNextReview(word: Word, remembered: boolean): Word {
  const now = Date.now();
  const newWord = { ...word };
  
  if (remembered) {
    newWord.correctCount += 1;
    
    // Увеличиваем фактор легкости
    if (newWord.easeFactor < 2.5) {
      newWord.easeFactor = Math.min(2.5, newWord.easeFactor + 0.15);
    }
    
    // Увеличиваем интервал
    if (newWord.interval === 0) {
      newWord.interval = 1; // 1 день
    } else if (newWord.interval === 1) {
      newWord.interval = 3; // 3 дня
    } else {
      newWord.interval = Math.round(newWord.interval * newWord.easeFactor);
    }
  } else {
    newWord.wrongCount += 1;
    
    // Уменьшаем фактор легкости
    newWord.easeFactor = Math.max(1.3, newWord.easeFactor - 0.2);
    
    // Сбрасываем интервал
    newWord.interval = 0;
  }
  
  newWord.lastReviewed = now;
  newWord.nextReview = now + (newWord.interval * 24 * 60 * 60 * 1000);
  
  return newWord;
}

// Получить слова для повторения (сортировка по приоритету)
export function getWordsForReview(words: Word[]): Word[] {
  const now = Date.now();
  
  return words
    .map((word, index) => ({ word, index }))
    .sort((a, b) => {
      // Слова, которые нужно повторить (nextReview прошел)
      const aReady = a.word.nextReview <= now;
      const bReady = b.word.nextReview <= now;
      
      if (aReady && !bReady) return -1;
      if (!aReady && bReady) return 1;
      
      // Среди готовых - сначала те, у которых больше ошибок
      if (aReady && bReady) {
        const aPriority = a.word.wrongCount / (a.word.correctCount + 1);
        const bPriority = b.word.wrongCount / (b.word.correctCount + 1);
        return bPriority - aPriority;
      }
      
      // Среди не готовых - по времени следующего повторения
      return a.word.nextReview - b.word.nextReview;
    })
    .map(item => item.word);
}

// Создать новое слово
export function createWord(front: string, back: string, description?: string, imageUrl?: string): Word {
  const now = Date.now();
  return {
    id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
    front,
    back,
    description,
    imageUrl,
    correctCount: 0,
    wrongCount: 0,
    lastReviewed: now,
    nextReview: now, // сразу доступно для изучения
    easeFactor: 2.5,
    interval: 0,
  };
}

