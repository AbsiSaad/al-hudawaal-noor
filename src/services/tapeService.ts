import { supabase, handleSupabaseError } from '../lib/supabase';
import { Tape, SearchFilters } from '../types/Tape';
import { Database } from '../types/database';

type TapeRow = Database['public']['Tables']['tapes']['Row'];
type TapeInsert = Database['public']['Tables']['tapes']['Insert'];

// Convert database row to Tape interface
const mapRowToTape = (row: TapeRow): Tape => ({
  id: row.id,
  tape_number: row.tape_number,
  duration: row.duration,
  category: row.category as any,
  sequence_relation: row.sequence_relation || '',
  audio_quality: row.audio_quality as any,
  question_types: row.question_types || [],
  transcription_text: row.transcription_text || '',
  subject_classification: row.subject_classification || [],
  download_link: row.download_link || '',
  source_location: row.source_location || '',
  source_link: row.source_link || '',
  raw_link: row.raw_link || '',
  ready_link: row.ready_link || '',
  material_classification: row.material_classification || [],
  noise_type: row.noise_type || '',
  duration_after_study: row.duration_after_study || '',
  duration_after_editing: row.duration_after_editing || '',
  study_assignee: row.study_assignee || '',
  editing_assignee: row.editing_assignee || '',
  broadcast_evaluation: row.broadcast_evaluation || '',
  has_content_markers: row.has_content_markers || false,
  has_markers: row.has_markers || false,
  main_topic: row.main_topic || '',
  material_rating: row.material_rating || 0,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

// Convert Tape to database insert format
const mapTapeToInsert = (tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>): TapeInsert => ({
  tape_number: tape.tape_number,
  duration: tape.duration,
  category: tape.category,
  sequence_relation: tape.sequence_relation || null,
  audio_quality: tape.audio_quality,
  question_types: tape.question_types,
  transcription_text: tape.transcription_text || null,
  subject_classification: tape.subject_classification,
  download_link: tape.download_link || null,
  source_location: tape.source_location || null,
  source_link: tape.source_link || null,
  raw_link: tape.raw_link || null,
  ready_link: tape.ready_link || null,
  material_classification: tape.material_classification,
  noise_type: tape.noise_type || null,
  duration_after_study: tape.duration_after_study || null,
  duration_after_editing: tape.duration_after_editing || null,
  study_assignee: tape.study_assignee || null,
  editing_assignee: tape.editing_assignee || null,
  broadcast_evaluation: tape.broadcast_evaluation || null,
  has_content_markers: tape.has_content_markers,
  has_markers: tape.has_markers,
  main_topic: tape.main_topic || null,
  material_rating: tape.material_rating,
});

export const tapeService = {
  // Get all tapes
  async getAllTapes(): Promise<Tape[]> {
    try {
      const { data, error } = await supabase
        .from('tapes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(mapRowToTape);
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // Add new tape
  async addTape(tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>): Promise<Tape> {
    try {
      const insertData = mapTapeToInsert(tape);
      
      const { data, error } = await supabase
        .from('tapes')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;
      return mapRowToTape(data);
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // Add new tape with duplicate handling
  async addTapeWithDuplicateHandling(tape: Omit<Tape, 'id' | 'created_at' | 'updated_at'>): Promise<Tape | null> {
    try {
      // First check if a tape with this tape_number already exists
      const { data: existingTape, error: checkError } = await supabase
        .from('tapes')
        .select('id')
        .eq('tape_number', tape.tape_number)
        .maybeSingle();

      if (checkError) throw checkError;
      
      // If tape already exists, return null to indicate it was skipped
      if (existingTape) {
        return null;
      }

      // If no existing tape found, proceed with insert
      const insertData = mapTapeToInsert(tape);
      
      const { data, error } = await supabase
        .from('tapes')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;
      return mapRowToTape(data);
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // Update tape
  async updateTape(id: string, updates: Partial<Tape>): Promise<Tape> {
    try {
      const { data, error } = await supabase
        .from('tapes')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select();

      if (error) throw error;
      
      if (!data || data.length === 0) {
        throw new Error(`Tape with ID ${id} not found for update`);
      }
      
      return mapRowToTape(data[0]);
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // Delete tape
  async deleteTape(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('tapes')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error);
      throw error;
    }
  },

  // Search tapes with filters
  async searchTapes(filters: SearchFilters): Promise<Tape[]> {
    try {
      let query = supabase.from('tapes').select('*');

      // Text search using full-text search
      if (filters.search_text) {
        query = query.textSearch('transcription_text', filters.search_text, {
          type: 'websearch',
          config: 'arabic'
        });
      }

      // Category filter
      if (filters.category) {
        query = query.eq('category', filters.category);
      }

      // Audio quality filter
      if (filters.audio_quality) {
        query = query.eq('audio_quality', filters.audio_quality);
      }

      // Question types filter
      if (filters.question_types && filters.question_types.length > 0) {
        query = query.overlaps('question_types', filters.question_types);
      }

      // Subject classification filter
      if (filters.subject_classification && filters.subject_classification.length > 0) {
        query = query.overlaps('subject_classification', filters.subject_classification);
      }

      // Order by creation date
      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;

      if (error) throw error;
      
      let results = data.map(mapRowToTape);

      // Client-side duration filter (since Supabase doesn't support time range queries easily)
      if (filters.duration_range) {
        results = results.filter(tape => {
          const [hours, minutes] = tape.duration.split(':').map(Number);
          const durationMinutes = hours * 60 + minutes;
          const [min, max] = filters.duration_range!;
          return durationMinutes >= min && durationMinutes <= max;
        });
      }

      return results;
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // Get tape by ID
  async getTapeById(id: string): Promise<Tape | null> {
    try {
      const { data, error } = await supabase
        .from('tapes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return mapRowToTape(data);
    } catch (error) {
      handleSupabaseError(error);
      return null;
    }
  },

  // Get tapes by tape numbers (for sequence relations)
  async getTapesByNumbers(tapeNumbers: string[]): Promise<Tape[]> {
    try {
      const { data, error } = await supabase
        .from('tapes')
        .select('*')
        .in('tape_number', tapeNumbers)
        .order('tape_number');

      if (error) throw error;
      return data.map(mapRowToTape);
    } catch (error) {
      handleSupabaseError(error);
      return [];
    }
  },

  // Get statistics
  async getStatistics() {
    try {
      const { data, error } = await supabase
        .from('tapes')
        .select('category, audio_quality, question_types, subject_classification, duration');

      if (error) throw error;

      const stats = {
        totalTapes: data.length,
        categoryStats: {} as Record<string, number>,
        qualityStats: {} as Record<string, number>,
        questionTypeStats: {} as Record<string, number>,
        subjectStats: {} as Record<string, number>,
        totalDuration: 0,
      };

      data.forEach(tape => {
        // Category stats
        stats.categoryStats[tape.category] = (stats.categoryStats[tape.category] || 0) + 1;
        
        // Quality stats
        stats.qualityStats[tape.audio_quality] = (stats.qualityStats[tape.audio_quality] || 0) + 1;
        
        // Question type stats
        tape.question_types?.forEach(type => {
          stats.questionTypeStats[type] = (stats.questionTypeStats[type] || 0) + 1;
        });
        
        // Subject stats
        tape.subject_classification?.forEach(subject => {
          stats.subjectStats[subject] = (stats.subjectStats[subject] || 0) + 1;
        });

        // Duration calculation
        const [hours, minutes, seconds] = tape.duration.split(':').map(Number);
        stats.totalDuration += hours * 3600 + minutes * 60 + (seconds || 0);
      });

      return stats;
    } catch (error) {
      handleSupabaseError(error);
      return null;
    }
  }
};