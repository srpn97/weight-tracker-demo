import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    "Missing Supabase credentials. Copy .env.example to .env and fill in your keys."
  );
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export interface WeightEntry {
  sender_id: string;
  sender_name: string | null;
  weight_kg: number;
  weight_lbs: number | null;
  date: string; // YYYY-MM-DD
  raw_message: string | null;
}

export async function upsertWeight(entry: WeightEntry): Promise<void> {
  // Delete any existing entry for the same person+date, then insert fresh
  await supabase
    .from("weights")
    .delete()
    .eq("sender_id", entry.sender_id)
    .eq("date", entry.date);

  const { error } = await supabase.from("weights").insert(entry);
  if (error) throw new Error(`Failed to save weight: ${error.message}`);
}

export async function getWeightHistory(
  senderId: string,
  limit?: number
): Promise<{ date: string; weight_kg: number }[]> {
  let query = supabase
    .from("weights")
    .select("date, weight_kg")
    .eq("sender_id", senderId)
    .order("date", { ascending: false });

  if (limit !== undefined) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to fetch history: ${error.message}`);
  return data || [];
}
