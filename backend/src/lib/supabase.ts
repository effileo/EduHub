import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Note: In a real production scenario, prefer using SUPABASE_SERVICE_ROLE_KEY 
// for the backend to bypass RLS if needed, or use the token passed from frontend.
export const supabase = createClient(supabaseUrl, supabaseServiceKey)
