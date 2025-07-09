/*
  # Fix RLS Policy for Public Insert Access

  1. Security Changes
    - Update INSERT policy to allow public access for tapes table
    - This allows anonymous users to add tapes to the archive
    - Maintains existing read access for public users
    - Keeps UPDATE and DELETE restricted to authenticated users

  2. Rationale
    - The archive system appears to be designed for public contribution
    - Read access is already public, so allowing public INSERT makes sense
    - Administrative functions (UPDATE/DELETE) remain protected
*/

-- Drop the existing INSERT policy that requires authentication
DROP POLICY IF EXISTS "Allow authenticated users to insert tapes" ON tapes;

-- Create a new INSERT policy that allows public access
CREATE POLICY "Allow public insert access to tapes"
  ON tapes
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Ensure the existing policies remain intact
-- (The SELECT policy for public access should already exist)
-- (The UPDATE and DELETE policies for authenticated users should remain as-is)