/*
  # Create Tapes Archive Database

  1. New Tables
    - `tapes`
      - `id` (uuid, primary key)
      - `tape_number` (text, unique)
      - `duration` (text)
      - `category` (text)
      - `sequence_relation` (text)
      - `audio_quality` (text)
      - `question_types` (text array)
      - `transcription_text` (text)
      - `subject_classification` (text array)
      - `download_link` (text)
      - `source_location` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `tapes` table
    - Add policies for public read access
    - Add policies for authenticated user CRUD operations

  3. Performance
    - Add indexes for common query patterns
    - Add GIN indexes for array fields
    - Add trigger for automatic updated_at timestamp

  4. Sample Data
    - Insert 3 sample tape records for testing
*/

-- Create the tapes table
CREATE TABLE IF NOT EXISTS tapes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tape_number text UNIQUE NOT NULL,
  duration text NOT NULL,
  category text NOT NULL,
  sequence_relation text DEFAULT '',
  audio_quality text NOT NULL,
  question_types text[] DEFAULT '{}',
  transcription_text text DEFAULT '',
  subject_classification text[] DEFAULT '{}',
  download_link text DEFAULT '',
  source_location text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE tapes ENABLE ROW LEVEL SECURITY;

-- Create policies for data access
CREATE POLICY "Allow public read access to tapes"
  ON tapes
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to insert tapes"
  ON tapes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update tapes"
  ON tapes
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete tapes"
  ON tapes
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tapes_tape_number ON tapes(tape_number);
CREATE INDEX IF NOT EXISTS idx_tapes_category ON tapes(category);
CREATE INDEX IF NOT EXISTS idx_tapes_audio_quality ON tapes(audio_quality);
CREATE INDEX IF NOT EXISTS idx_tapes_question_types ON tapes USING GIN(question_types);
CREATE INDEX IF NOT EXISTS idx_tapes_subject_classification ON tapes USING GIN(subject_classification);
CREATE INDEX IF NOT EXISTS idx_tapes_created_at ON tapes(created_at DESC);

-- Create simple text search index for transcription
CREATE INDEX IF NOT EXISTS idx_tapes_transcription_text ON tapes USING GIN(to_tsvector('simple', transcription_text));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_tapes_updated_at ON tapes;
CREATE TRIGGER update_tapes_updated_at
  BEFORE UPDATE ON tapes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO tapes (
  tape_number,
  duration,
  category,
  sequence_relation,
  audio_quality,
  question_types,
  transcription_text,
  subject_classification,
  download_link,
  source_location
) VALUES 
(
  '234',
  '01:18:22',
  'فتاوى',
  'يتبع شريط 233',
  'جيد',
  ARRAY['فقه', 'منهج'],
  'بسم الله الرحمن الرحيم، الحمد لله رب العالمين، والصلاة والسلام على نبينا محمد وعلى آله وصحبه أجمعين...',
  ARRAY['باب الصيام', 'صلاة التراويح'],
  'https://archive.org/details/alalbani-234',
  'أرشيف الشيخ الألباني'
),
(
  '456',
  '02:15:30',
  'درس',
  'شريط منفرد',
  'ممتاز',
  ARRAY['عقيدة', 'توحيد'],
  'الحمد لله الذي هدانا لهذا وما كنا لنهتدي لولا أن هدانا الله...',
  ARRAY['باب التوحيد', 'أسماء الله الحسنى'],
  'https://archive.org/details/alalbani-456',
  'مكتبة الشيخ الألباني'
),
(
  '789',
  '00:45:12',
  'لقاء مفتوح',
  'الجزء الأول من 3 أجزاء',
  'متوسط',
  ARRAY['متفرقات', 'فقه'],
  'السلام عليكم ورحمة الله وبركاته، أهلاً وسهلاً بكم في هذا اللقاء المفتوح...',
  ARRAY['باب الطهارة', 'آداب المسجد'],
  'https://archive.org/details/alalbani-789',
  'يوتيوب'
)
ON CONFLICT (tape_number) DO NOTHING;