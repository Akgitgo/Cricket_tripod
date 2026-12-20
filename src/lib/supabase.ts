import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-cricket-hustle.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "dummy_anon_key";

/**
 * Browser-side Supabase client using @supabase/ssr.
 * Automatically synchronizes authentication session state with browser cookies
 * so Next.js middleware and Server Components can verify sessions.
 */
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
