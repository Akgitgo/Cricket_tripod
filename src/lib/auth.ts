import { supabase } from "@/lib/supabase";

export const supabasePublic = supabase;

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
  // In client, supabase auth handles session via cookies; here we just return null placeholder.
  return null;
};
