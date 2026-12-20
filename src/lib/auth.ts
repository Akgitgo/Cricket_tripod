import { createClient } from "@supabase/supabase-js";

export const supabasePublic = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Session = {
  access_token: string;
  refresh_token: string;
  expires_at: number | null;
  user: {
    id: string;
    email: string;
    role?: string;
  };
};

export const getClientSession = async (): Promise<Session | null> => {
  // In client, supabase auth handles session via localStorage; here we just return null placeholder.
  return null;
};
