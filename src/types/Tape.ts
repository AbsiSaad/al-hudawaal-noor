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
  
  // البيانات العامة (General Data)
  raw_tape_number: string;
  internet_source_link: string;
  total_duration: string;
  data_filled_by: string;
  series_origin: SeriesOrigin;
  general_tape_quality: number;
  has_audio_numbering: boolean;
  audio_material_source: AudioMaterialSource;
  recording_date: string;
  recording_location: string;
  internet_publish_date: string;
  tape_index: string;
  full_transcription: string;
  original_title: string;
  
  // دراسة المادة الصوتية (Audio Material Study)
  studied_material_link: string;
  duration_after_study_full: string;
  study_assignee_name: string;
  file_extension: FileExtension;
  sample_rate: string;
  bit_rate: string;
  db_level: string;
  sheikh_voice_quality: VoiceQuality;
  questioner_voice_quality: VoiceQuality;
  dominant_classification_type: DominantClassificationType;
  dominant_art_type: DominantArtType;
  is_sheikh_only_speaker: boolean;
  speakers_count: SpeakersCount;
  participant_with_sheikh: ParticipantWithSheikh;
  ready_numbering: string;
  material_classification_after_study: MaterialClassificationAfterStudy;
  material_category_classification: MaterialCategoryClassification;
  study_notes: string;
  study_recommendations: string;
  
  // التحرير الصوتي (Audio Editing)
  edited_material_link: string;
  duration_after_editing_full: string;
  editing_assignee_name: string;
  noise_type_detailed: NoiseTypeDetailed;
  noise_removal_status: NoiseRemovalStatus;
  markers_added: boolean;
  review_markers_added: boolean;
  needs_questioner_replacement: boolean;
  questioner_replacement_difficulty: QuestionerReplacementDifficulty;
  sheikh_session_status: SheikhSessionStatus;
  related_tapes_count: number;
  sheikh_voice_after_editing: VoiceQuality;
  suggested_session_title: string;
  extracted_clips_count: number;
  archive_work_number: string;
  
  // البث المسموع (Audio Broadcasting)
  broadcast_ready_link: string;
  duration_with_intro: string;
  broadcast_approval_assignee: string;
  is_approved_for_broadcast: boolean;
  suspension_reasons: string;
  seasonal_category: string;
  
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

export enum SeriesOrigin {
  FIRST_EDITION = 'الإصدار الأول',
  NEW_EDITION = 'الإصدار الجديد',
  JEDDAH_FATWAS = 'فتاوى جدة',
  EMIRATES_FATWAS = 'الفتاوى الإمارتية',
  ABLA_PHONE_FATWAS = 'فتاوى عبلا الهاتف'
}

export enum AudioMaterialSource {
  DAWATONA_FIRST = 'موقع دعوتنا أولا',
  LIBYA_CASSETTES = 'اشرطة كاسيت من ليبيا'
}

export enum FileExtension {
  MP3 = 'mp3',
  MP4 = 'mp4',
  WAV = 'wav'
}

export enum VoiceQuality {
  CLEAR = 'واضح',
  WEAK = 'ضعيف',
  NEEDS_PROCESSING = 'يحتاج الى معالجة'
}

export enum DominantClassificationType {
  FATWAS = 'فتاوى',
  OPEN_SESSION = 'جلسة مفتوحة',
  PRIVATE_SESSION = 'مجلس خاص',
  OCCASION = 'مناسبة',
  VARIED = 'متنوع',
  OPEN_COUNCIL = 'مجلس مفتوح'
}

export enum DominantArtType {
  FIQH = 'الفقه',
  HADITH = 'الحديث',
  HADITH_TERMINOLOGY = 'مصطلح الحديث',
  QURAN_SCIENCES = 'علوم القران',
  TAFSIR = 'التفسير',
  AQEEDAH_MANHAJ = 'العقيدة والمنهج',
  VARIED = 'متنوع',
  SHARIA_POLITICS = 'السياسة الشرعية',
  CONTEMPORARY_FIQH = 'فقه النوازل'
}

export enum SpeakersCount {
  ONE = '1',
  TWO = '2',
  THREE = '3',
  FOUR = '4',
  MANY = 'كثيرون'
}

export enum ParticipantWithSheikh {
  UNKNOWN = 'شخص مجهول',
  ABU_LAYLA = 'أبو ليلة محمد أحمد',
  ALI_HALABI = 'على الحلبي',
  HASSAN_MASHHOUR = 'حسن مشهور',
  MOHAMMED_SHAQRA = 'محمد شقرة'
}

export enum MaterialClassificationAfterStudy {
  SUSPENDED = 'موقوف',
  POSTPONED = 'مؤجل',
  READY_FOR_BROADCAST = 'صالح للبث',
  EXCLUDED_TECHNICAL = 'مستبعدة لأسباب فنية',
  EXCLUDED_SHARIA = 'مستبعدة لأسباب شرعية'
}

export enum MaterialCategoryClassification {
  LECTURES = 'المحاضرات',
  SPEECHES = 'كلمات',
  OPEN_COUNCIL = 'مجلس مفتوح',
  SEASONAL = 'موسميات'
}

export enum NoiseTypeDetailed {
  VERY_NORMAL = 'عادي جدا',
  STORAGE_DEVICE = 'جهاز التخزين',
  RECORDING_ENVIRONMENT = 'بيئة التسجيل',
  AUDIENCE_TALK = 'حديث الجمهور',
  RECORDING_PICKUP = 'لاقط التسجيل'
}

export enum NoiseRemovalStatus {
  YES_NO_EFFECT = 'نعم وبدون التأثير على صوت الشيخ',
  YES_SLIGHT_EFFECT = 'نغم ولكن تأثر صوت الشيخ قليلا',
  NO = 'لا'
}

export enum QuestionerReplacementDifficulty {
  EASY = 'بسهولة',
  DIFFICULT = 'صعب',
  IMPOSSIBLE = 'لا يمكن'
}

export enum SheikhSessionStatus {
  COMPLETE = 'كامل',
  INCOMPLETE = 'ناقص',
  CAN_BROADCAST_INCOMPLETE = 'يمكن بثه وهو ناقص',
  SEQUENTIAL = 'متسلسل مع اشرطة أخرى'
}

export interface SearchFilters {
  category?: Category | '';
  audio_quality?: AudioQuality | '';
  noise_type?: NoiseType | '';
  broadcast_evaluation?: BroadcastEvaluation | '';
  series_origin?: SeriesOrigin | '';
  audio_material_source?: AudioMaterialSource | '';
  dominant_classification_type?: DominantClassificationType | '';
  dominant_art_type?: DominantArtType | '';
  material_classification_after_study?: MaterialClassificationAfterStudy | '';
  question_types?: string[];
  subject_classification?: string[];
  material_classification?: string[];
  duration_range?: [number, number];
  search_text?: string;
  material_rating?: number;
  general_tape_quality?: number;
  study_assignee?: string;
  editing_assignee?: string;
  recording_date_from?: string;
  recording_date_to?: string;
  internet_publish_date_from?: string;
  internet_publish_date_to?: string;
}