export interface Tape {
  id: string;
  tape_number: string;
  duration: string;
  category: Category;
  sequence_relation: string;
  audio_quality: AudioQuality;
  question_types: string[];
  transcription_text: string;
  subject_classification: string[];
  download_link: string;
  source_location: string;
  source_link: string;
  raw_link: string;
  ready_link: string;
  material_classification: string[];
  noise_type: NoiseType;
  duration_after_study: string;
  duration_after_editing: string;
  study_assignee: string;
  editing_assignee: string;
  broadcast_evaluation: BroadcastEvaluation;
  has_content_markers: boolean;
  has_markers: boolean;
  main_topic: string;
  material_rating: number;
  created_at: string;
  updated_at: string;
}

export enum Category {
  LESSON = 'درس',
  FATWA = 'فتاوى',
  DEBATE = 'مناظرة',
  OPEN_MEETING = 'لقاء مفتوح',
  SEMINAR = 'ندوة',
  LECTURE = 'محاضرة'
}

export enum AudioQuality {
  EXCELLENT = 'ممتاز',
  GOOD = 'جيد',
  AVERAGE = 'متوسط',
  POOR = 'ضعيف'
}

export enum NoiseType {
  STORAGE_DEVICE = 'جهاز التخزين',
  RECORDING_ENVIRONMENT = 'بيئة التسجيل',
  AUDIENCE_TALK = 'حديث الجمهور',
  WEAK_MIC = 'ضعف مايك التسجيل'
}

export enum BroadcastEvaluation {
  EXCELLENT = 'ممتاز',
  GOOD = 'جيد',
  ACCEPTABLE = 'مقبول',
  NEEDS_WORK = 'يحتاج عمل',
  NOT_SUITABLE = 'غير مناسب'
}

export interface SearchFilters {
  category?: Category | '';
  audio_quality?: AudioQuality | '';
  noise_type?: NoiseType | '';
  broadcast_evaluation?: BroadcastEvaluation | '';
  question_types?: string[];
  subject_classification?: string[];
  material_classification?: string[];
  duration_range?: [number, number];
  search_text?: string;
  material_rating?: number;
  study_assignee?: string;
  editing_assignee?: string;
}