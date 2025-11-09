export interface Word {
  id: string;
  front: string; // слово на иностранном языке
  back: string; // перевод
  description?: string; // опциональное описание
  imageUrl?: string; // URL или base64 картинки
  correctCount: number; // сколько раз правильно ответили
  wrongCount: number; // сколько раз неправильно ответили
  lastReviewed: number; // timestamp последнего повторения
  nextReview: number; // timestamp следующего повторения
  easeFactor: number; // фактор легкости для алгоритма повторений
  interval: number; // интервал в днях до следующего повторения
}

export interface AppState {
  words: Word[];
  currentIndex: number;
}

