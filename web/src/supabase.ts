import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase credentials. Copy web/.env.example to web/.env and fill in your keys."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface WeightRecord {
  id: number;
  created_at: string;
  sender_id: string;
  sender_name: string | null;
  weight_kg: number;
  weight_lbs: number | null;
  date: string;
  raw_message: string | null;
}

export async function getWeightsByDateRange(
  startDate: string,
  endDate: string
): Promise<WeightRecord[]> {
  const { data, error } = await supabase
    .from("weights")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });

  if (error) throw new Error(`Failed to fetch weights: ${error.message}`);
  return data || [];
}

export async function getRecentWeights(weeksBack = 12): Promise<WeightRecord[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - weeksBack * 7);

  return getWeightsByDateRange(
    startDate.toISOString().split("T")[0],
    endDate.toISOString().split("T")[0]
  );
}
