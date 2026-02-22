-- Run this SQL in your Supabase SQL Editor

-- Create profiles table linked to auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('student', 'admin')) NOT NULL DEFAULT 'student',
  roll_number TEXT,
  branch TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create activities table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category TEXT CHECK (category IN ('Coding', 'Aptitude', 'Core', 'SoftSkills')) NOT NULL,
  description TEXT NOT NULL CHECK (char_length(description) >= 5),
  quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 200),
  unit TEXT CHECK (unit IN ('problems', 'hours', 'topics')) NOT NULL,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('Coding', 'Aptitude', 'Core', 'SoftSkills')) NOT NULL,
  target_quantity INTEGER NOT NULL,
  unit TEXT CHECK (unit IN ('problems', 'hours', 'topics')) NOT NULL,
  deadline DATE NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_to TEXT NOT NULL, -- 'all' or specific roll number
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for activities
CREATE POLICY "Students can view their own activities, admins view all."
  ON activities FOR SELECT
  USING (
    auth.uid() = student_id OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Students can insert their own activities."
  ON activities FOR INSERT
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own activities."
  ON activities FOR UPDATE
  USING (auth.uid() = student_id);

CREATE POLICY "Students can delete their own activities."
  ON activities FOR DELETE
  USING (auth.uid() = student_id);

-- RLS Policies for tasks
CREATE POLICY "Tasks are viewable by everyone."
  ON tasks FOR SELECT USING (true);

CREATE POLICY "Only admins can insert tasks."
  ON tasks FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Only admins can update tasks."
  ON tasks FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Only admins can delete tasks."
  ON tasks FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Function to handle new user registration sync to profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, roll_number, branch)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'name',
    new.email,
    new.raw_user_meta_data->>'role',
    new.raw_user_meta_data->>'rollNumber',
    new.raw_user_meta_data->>'branch'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
