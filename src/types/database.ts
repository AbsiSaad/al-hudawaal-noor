export interface Database {
  public: {
    Tables: {
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          action_type: string;
          resource_type: string;
          resource_id: string | null;
          details: Record<string, any>;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action_type: string;
          resource_type: string;
          resource_id?: string | null;
          details?: Record<string, any>;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          action_type?: string;
          resource_type?: string;
          resource_id?: string | null;
          details?: Record<string, any>;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          tape_id: string;
          notes: string;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          tape_id: string;
          notes?: string;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          tape_id?: string;
          notes?: string;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      favorite_collections: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          color: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          description?: string;
          color?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string;
          color?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      favorite_collection_items: {
        Row: {
          id: string;
          collection_id: string;
          favorite_id: string;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          collection_id: string;
          favorite_id: string;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          collection_id?: string;
          favorite_id?: string;
          order_index?: number;
          created_at?: string;
        };
      };
      tapes: {
        Row: {
          id: string;
          tape_number: string;
          duration: string;
          category: string;
          sequence_relation: string | null;
          audio_quality: string;
          question_types: string[];
          transcription_text: string | null;
          subject_classification: string[];
          download_link: string | null;
          source_location: string | null;
          source_link: string | null;
          raw_link: string | null;
          ready_link: string | null;
          material_classification: string[];
          noise_type: string | null;
          duration_after_study: string | null;
          duration_after_editing: string | null;
          study_assignee: string | null;
          editing_assignee: string | null;
          broadcast_evaluation: string | null;
          has_content_markers: boolean;
          has_markers: boolean;
          main_topic: string | null;
          material_rating: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tape_number: string;
          duration: string;
          category: string;
          sequence_relation?: string | null;
          audio_quality: string;
          question_types?: string[];
          transcription_text?: string | null;
          subject_classification?: string[];
          download_link?: string | null;
          source_location?: string | null;
          source_link?: string | null;
          raw_link?: string | null;
          ready_link?: string | null;
          material_classification?: string[];
          noise_type?: string | null;
          duration_after_study?: string | null;
          duration_after_editing?: string | null;
          study_assignee?: string | null;
          editing_assignee?: string | null;
          broadcast_evaluation?: string | null;
          has_content_markers?: boolean;
          has_markers?: boolean;
          main_topic?: string | null;
          material_rating?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tape_number?: string;
          duration?: string;
          category?: string;
          sequence_relation?: string | null;
          audio_quality?: string;
          question_types?: string[];
          transcription_text?: string | null;
          subject_classification?: string[];
          download_link?: string | null;
          source_location?: string | null;
          source_link?: string | null;
          raw_link?: string | null;
          ready_link?: string | null;
          material_classification?: string[];
          noise_type?: string | null;
          duration_after_study?: string | null;
          duration_after_editing?: string | null;
          study_assignee?: string | null;
          editing_assignee?: string | null;
          broadcast_evaluation?: string | null;
          has_content_markers?: boolean;
          has_markers?: boolean;
          main_topic?: string | null;
          material_rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}