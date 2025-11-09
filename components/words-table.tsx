'use client';

import { useState } from 'react';
import { Word } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Trash2, Save, Upload, Camera, X, ImagePlus } from 'lucide-react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface WordsTableProps {
  words: Word[];
  onUpdateWord: (id: string, updates: Partial<Word>) => void;
  onDeleteWord: (id: string) => void;
}

interface EditingCell {
  wordId: string;
  field: 'front' | 'back' | 'description';
  value: string;
}

export function WordsTable({ words, onUpdateWord, onDeleteWord }: WordsTableProps) {
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleCellClick = (wordId: string, field: 'front' | 'back' | 'description', currentValue: string) => {
    setEditingCell({ wordId, field, value: currentValue });
    setHasChanges(false);
  };

  const handleCellChange = (value: string) => {
    if (editingCell) {
      setEditingCell({ ...editingCell, value });
      setHasChanges(true);
    }
  };

  const handleSave = () => {
    if (editingCell && hasChanges) {
      onUpdateWord(editingCell.wordId, {
        [editingCell.field]: editingCell.value.trim() || undefined,
      });
    }
    setEditingCell(null);
    setHasChanges(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setHasChanges(false);
    }
  };

  const openImageEditor = (wordId: string, currentImage?: string) => {
    setEditingImageId(wordId);
    setImageUrl(currentImage || '');
    setImagePreview(currentImage || null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImageUrl(base64String);
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImageUrl(base64String);
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    setImagePreview(url);
  };

  const saveImage = () => {
    if (editingImageId) {
      onUpdateWord(editingImageId, {
        imageUrl: imageUrl || undefined,
      });
      closeImageEditor();
    }
  };

  const removeImage = () => {
    if (editingImageId) {
      onUpdateWord(editingImageId, {
        imageUrl: undefined,
      });
      closeImageEditor();
    }
  };

  const closeImageEditor = () => {
    setEditingImageId(null);
    setImageUrl('');
    setImagePreview(null);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date().getTime();
    const diff = date.getTime() - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return 'Готово';
    if (days === 0) return 'Сегодня';
    if (days === 1) return 'Завтра';
    return `${days}д`;
  };

  if (words.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-gray-400 py-8">
        Нет добавленных слов
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Кнопка сохранения */}
      {editingCell && hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} size="sm" className="gap-2">
            <Save className="w-4 h-4" />
            Сохранить изменения
          </Button>
        </div>
      )}

      {/* Таблица для десктопа */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
              <th className="text-center p-3 font-semibold text-sm w-16"></th>
              <th className="text-left p-3 font-semibold text-sm">Слово</th>
              <th className="text-left p-3 font-semibold text-sm">Перевод</th>
              <th className="text-left p-3 font-semibold text-sm">Описание</th>
              <th className="text-center p-3 font-semibold text-sm w-24">✓/✗</th>
              <th className="text-center p-3 font-semibold text-sm w-24">След.</th>
              <th className="text-center p-3 font-semibold text-sm w-16"></th>
            </tr>
          </thead>
          <tbody>
            {words.map((word) => (
              <tr
                key={word.id}
                className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <td className="p-3">
                  <div 
                    className="relative w-10 h-10 rounded overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all group"
                    onClick={() => openImageEditor(word.id, word.imageUrl)}
                    title="Изменить картинку"
                  >
                    {word.imageUrl ? (
                      <Image
                        src={word.imageUrl}
                        alt={word.front}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                        <ImagePlus className="w-5 h-5 text-gray-400 group-hover:text-indigo-600" />
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="p-3 cursor-text"
                  onClick={() => handleCellClick(word.id, 'front', word.front)}
                >
                  {editingCell?.wordId === word.id && editingCell.field === 'front' ? (
                    <input
                      type="text"
                      value={editingCell.value}
                      onChange={(e) => handleCellChange(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={handleSave}
                      className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900"
                      autoFocus
                    />
                  ) : (
                    <span className="font-semibold">{word.front}</span>
                  )}
                </td>
                <td
                  className="p-3 cursor-text"
                  onClick={() => handleCellClick(word.id, 'back', word.back)}
                >
                  {editingCell?.wordId === word.id && editingCell.field === 'back' ? (
                    <input
                      type="text"
                      value={editingCell.value}
                      onChange={(e) => handleCellChange(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={handleSave}
                      className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900"
                      autoFocus
                    />
                  ) : (
                    <span>{word.back}</span>
                  )}
                </td>
                <td
                  className="p-3 cursor-text"
                  onClick={() => handleCellClick(word.id, 'description', word.description || '')}
                >
                  {editingCell?.wordId === word.id && editingCell.field === 'description' ? (
                    <input
                      type="text"
                      value={editingCell.value}
                      onChange={(e) => handleCellChange(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={handleSave}
                      className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900"
                      autoFocus
                    />
                  ) : (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {word.description || '—'}
                    </span>
                  )}
                </td>
                <td className="p-3 text-center text-sm">
                  <span className="text-green-600 dark:text-green-400">✓{word.correctCount}</span>
                  {' / '}
                  <span className="text-red-600 dark:text-red-400">✗{word.wrongCount}</span>
                </td>
                <td className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(word.nextReview)}
                </td>
                <td className="p-3 text-center">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      if (confirm(`Удалить слово "${word.front}"?`)) {
                        onDeleteWord(word.id);
                      }
                    }}
                    className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Карточки для мобильных */}
      <div className="md:hidden space-y-3">
        {words.map((word) => (
          <div
            key={word.id}
            className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-3"
          >
            <div 
              className="relative w-full h-40 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
              onClick={() => openImageEditor(word.id, word.imageUrl)}
            >
              {word.imageUrl ? (
                <Image
                  src={word.imageUrl}
                  alt={word.front}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <ImagePlus className="w-8 h-8 text-gray-400" />
                  <span className="ml-2 text-sm text-gray-500">Добавить картинку</span>
                </div>
              )}
            </div>
            
            <div
              className="cursor-text"
              onClick={() => handleCellClick(word.id, 'front', word.front)}
            >
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Слово:</div>
              {editingCell?.wordId === word.id && editingCell.field === 'front' ? (
                <input
                  type="text"
                  value={editingCell.value}
                  onChange={(e) => handleCellChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleSave}
                  className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900 font-semibold"
                  autoFocus
                />
              ) : (
                <div className="font-semibold text-base">{word.front}</div>
              )}
            </div>

            <div
              className="cursor-text"
              onClick={() => handleCellClick(word.id, 'back', word.back)}
            >
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Перевод:</div>
              {editingCell?.wordId === word.id && editingCell.field === 'back' ? (
                <input
                  type="text"
                  value={editingCell.value}
                  onChange={(e) => handleCellChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleSave}
                  className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900"
                  autoFocus
                />
              ) : (
                <div className="text-gray-700 dark:text-gray-300">{word.back}</div>
              )}
            </div>

            <div
              className="cursor-text"
              onClick={() => handleCellClick(word.id, 'description', word.description || '')}
            >
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Описание:</div>
              {editingCell?.wordId === word.id && editingCell.field === 'description' ? (
                <input
                  type="text"
                  value={editingCell.value}
                  onChange={(e) => handleCellChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleSave}
                  className="w-full px-2 py-1 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-900"
                  autoFocus
                />
              ) : (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {word.description || '—'}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm">
                <span className="text-green-600 dark:text-green-400">✓{word.correctCount}</span>
                {' / '}
                <span className="text-red-600 dark:text-red-400">✗{word.wrongCount}</span>
                <span className="text-gray-500 dark:text-gray-400 ml-3">
                  {formatDate(word.nextReview)}
                </span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  if (confirm(`Удалить слово "${word.front}"?`)) {
                    onDeleteWord(word.id);
                  }
                }}
                className="h-8 w-8 text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Подсказка */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center pt-2">
        💡 Нажмите на ячейку для редактирования • Enter для сохранения • Esc для отмены • Кликните на картинку для изменения
      </div>

      {/* Диалог редактирования картинки */}
      <Dialog open={editingImageId !== null} onOpenChange={(open) => !open && closeImageEditor()}>
        <DialogContent className="max-w-[95vw] sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">Изменить картинку</DialogTitle>
            <DialogDescription className="text-sm">
              Загрузите новую картинку, сфотографируйте или вставьте URL
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Кнопки действий - мобильная версия */}
            <div className="grid grid-cols-2 gap-2 sm:hidden">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => document.getElementById('table-camera-capture')?.click()}
                className="h-20 flex-col gap-2"
              >
                <Camera className="w-6 h-6" />
                <span className="text-xs">Камера</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => document.getElementById('table-image-upload')?.click()}
                className="h-20 flex-col gap-2"
              >
                <Upload className="w-6 h-6" />
                <span className="text-xs">Загрузить</span>
              </Button>
            </div>

            {/* URL ввод */}
            <div className="space-y-2">
              <Label className="text-sm sm:text-base">URL картинки (опционально)</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="Вставьте URL"
                  value={imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  className="text-base"
                />
                {/* Кнопки для десктопа */}
                <div className="hidden sm:flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => document.getElementById('table-image-upload')?.click()}
                    title="Загрузить файл"
                  >
                    <Upload className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => document.getElementById('table-camera-capture')?.click()}
                    title="Сделать фото"
                  >
                    <Camera className="w-4 h-4" />
                  </Button>
                </div>
                <input
                  id="table-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <input
                  id="table-camera-capture"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraCapture}
                  className="hidden"
                />
              </div>
            </div>
            
            {/* Предпросмотр */}
            {imagePreview && (
              <div className="relative w-full h-48 sm:h-64 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                <Image
                  src={imagePreview}
                  alt="Предпросмотр"
                  fill
                  className="object-contain bg-gray-50 dark:bg-gray-900"
                  unoptimized
                />
              </div>
            )}
          </div>

          {/* Кнопки управления */}
          <div className="flex flex-col sm:flex-row sm:justify-between gap-2 pb-2">
            <Button
              type="button"
              variant="destructive"
              onClick={removeImage}
              className="w-full sm:w-auto order-3 sm:order-1"
              size="lg"
            >
              <X className="w-4 h-4 mr-2" />
              Удалить
            </Button>
            <div className="flex flex-col sm:flex-row gap-2 order-1 sm:order-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeImageEditor}
                className="w-full sm:w-auto"
                size="lg"
              >
                Отмена
              </Button>
              <Button
                type="button"
                onClick={saveImage}
                className="w-full sm:w-auto"
                size="lg"
              >
                <Save className="w-4 h-4 mr-2" />
                Сохранить
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
