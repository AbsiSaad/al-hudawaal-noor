/*
  # Authentication and Authorization Setup

  1. Security Policies
    - Update RLS policies to work with authenticated users
    - Ensure proper access control for tapes table
    
  2. User Management
    - Enable user registration and authentication
    - Set up proper user roles and permissions
*/

-- Update existing policies to be more specific about authentication
DROP POLICY IF EXISTS "Allow public read access to tapes" ON tapes;
DROP POLICY IF EXISTS "Allow public insert access to tapes" ON tapes;

-- Create new policies for authenticated users
CREATE POLICY "Allow authenticated users to read tapes"
  ON tapes
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert tapes"
  ON tapes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Keep existing update and delete policies for authenticated users
-- (These should already exist from previous migrations)

-- Ensure RLS is enabled
ALTER TABLE tapes ENABLE ROW LEVEL SECURITY;

-- Create a function to handle user profile updates
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- You can add custom logic here when a new user signs up
  -- For example, creating a user profile record
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup (optional)
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION handle_new_user();