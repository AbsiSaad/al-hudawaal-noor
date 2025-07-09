import { useState, useEffect } from 'react';
import { Tape, SearchFilters } from '../types/Tape';
import { tapeService } from '../services/tapeService';
import { logTapeActivity } from '../services/activityLogService';

export const useTapes = () => {
  const [tapes, setTapes] = useState<Tape[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTapes();
  }, []);

  const loadTapes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await tapeService.getAllTapes();
      setTapes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في تحميل البيانات');
      console.error('Error loading tapes:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTape = async (newTape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const tape = await tapeService.addTape(newTape);
      setTapes(prev => [tape, ...prev]);
      
      // تسجيل النشاط
      await logTapeActivity.create(tape.tape_number, {
        category: tape.category,
        duration: tape.duration
      });
      
      return tape;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إضافة الشريط');
      throw err;
    }
  };

  const addTapeWithDuplicateHandling = async (newTape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const tape = await tapeService.addTapeWithDuplicateHandling(newTape);
      if (tape) {
        setTapes(prev => [tape, ...prev]);
        
        // تسجيل النشاط
        await logTapeActivity.create(tape.tape_number, {
          category: tape.category,
          duration: tape.duration
        });
      }
      return tape;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في إضافة الشريط');
      throw err;
    }
  };

  const updateTape = async (id: string, updates: Partial<Tape>) => {
    try {
      const originalTape = tapes.find(t => t.id === id);
      const updatedTape = await tapeService.updateTape(id, updates);
      setTapes(prev => prev.map(tape => tape.id === id ? updatedTape : tape));
      
      // تسجيل النشاط
      if (originalTape) {
        const changes = Object.keys(updates).filter(key => 
          key !== 'updated_at' && updates[key as keyof Tape] !== originalTape[key as keyof Tape]
        );
        
        await logTapeActivity.update(updatedTape.tape_number, changes, {
          changes: changes,
          old_values: changes.reduce((acc, key) => {
            acc[key] = originalTape[key as keyof Tape];
            return acc;
          }, {} as any),
          new_values: changes.reduce((acc, key) => {
            acc[key] = updates[key as keyof Tape];
            return acc;
          }, {} as any)
        });
      }
      
      return updatedTape;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'حدث خطأ في تحديث الشريط';
      
      // If the tape was not found for update, refresh the data to sync with database
      if (errorMessage.includes('not found for update')) {
        await loadTapes();
        return null; // Return null to indicate the tape was not found
      }
      
      setError(errorMessage);
      throw err;
    }
  };

  const deleteTape = async (id: string) => {
    try {
      const tapeToDelete = tapes.find(t => t.id === id);
      await tapeService.deleteTape(id);
      setTapes(prev => prev.filter(tape => tape.id !== id));
      
      // تسجيل النشاط
      if (tapeToDelete) {
        await logTapeActivity.delete(tapeToDelete.tape_number, {
          category: tapeToDelete.category,
          duration: tapeToDelete.duration
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في حذف الشريط');
      throw err;
    }
  };

  const searchTapes = async (filters: SearchFilters): Promise<Tape[]> => {
    try {
      setError(null);
      const results = await tapeService.searchTapes(filters);
      
      // تسجيل نشاط البحث
      const { logSystemActivity } = await import('../services/activityLogService');
      await logSystemActivity.search(
        filters.search_text || '',
        filters,
        results.length
      );
      
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ في البحث');
      return [];
    }
  };

  const filterTapes = (filters: SearchFilters): Tape[] => {
    // For real-time filtering on loaded data
    if (Object.keys(filters).length === 0) return tapes;
    
    return tapes.filter(tape => {
      if (filters.search_text) {
        const searchTerm = filters.search_text.toLowerCase();
        const searchableText = `${tape.tape_number} ${tape.transcription_text} ${tape.subject_classification.join(' ')} ${tape.question_types.join(' ')}`.toLowerCase();
        if (!searchableText.includes(searchTerm)) return false;
      }

      if (filters.category && tape.category !== filters.category) return false;
      if (filters.audio_quality && tape.audio_quality !== filters.audio_quality) return false;
      if (filters.noise_type && tape.noise_type !== filters.noise_type) return false;
      if (filters.broadcast_evaluation && tape.broadcast_evaluation !== filters.broadcast_evaluation) return false;
      if (filters.material_rating && tape.material_rating !== filters.material_rating) return false;
      if (filters.study_assignee && tape.study_assignee !== filters.study_assignee) return false;
      if (filters.editing_assignee && tape.editing_assignee !== filters.editing_assignee) return false;
      
      if (filters.question_types && filters.question_types.length > 0) {
        if (!filters.question_types.some(type => tape.question_types.includes(type))) return false;
      }
      
      if (filters.subject_classification && filters.subject_classification.length > 0) {
        if (!filters.subject_classification.some(subject => tape.subject_classification.includes(subject))) return false;
      }
      
      if (filters.material_classification && filters.material_classification.length > 0) {
        if (!filters.material_classification.some(classification => tape.material_classification.includes(classification))) return false;
      }
      
      if (filters.duration_range) {
        const [hours, minutes] = tape.duration.split(':').map(Number);
        const durationMinutes = hours * 60 + minutes;
        const [min, max] = filters.duration_range;
        if (durationMinutes < min || durationMinutes > max) return false;
      }

      return true;
    });
  };

  return {
    tapes,
    loading,
    error,
    addTape,
    addTapeWithDuplicateHandling,
    updateTape,
    deleteTape,
    searchTapes,
    filterTapes
  };
};