/**
 * Creates the `weights` table in your Supabase database.
 *
 * Run once before starting the daemon:
 *   npx tsx scripts/migrate.ts
 */
import { supabase } from "../src/supabase.js";

console.log("🗄️  Running migration...\n");

const { error } = await supabase.rpc("exec_sql", {
  sql: `
    CREATE TABLE IF NOT EXISTS weights (
      id            BIGSERIAL PRIMARY KEY,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      sender_id     TEXT        NOT NULL,
      sender_name   TEXT,
      weight_kg     NUMERIC(6, 2) NOT NULL,
      weight_lbs    NUMERIC(6, 2),
      date          DATE        NOT NULL,
      raw_message   TEXT
    );

    -- Index for fast lookups by sender + date
    CREATE INDEX IF NOT EXISTS idx_weights_sender_date
      ON weights (sender_id, date DESC);

    -- Enable Row Level Security
    ALTER TABLE weights ENABLE ROW LEVEL SECURITY;

    -- Allow public read access (for the dashboard's anon key)
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'weights' AND policyname = 'Allow public read'
      ) THEN
        CREATE POLICY "Allow public read" ON weights
          FOR SELECT TO anon USING (true);
      END IF;
    END $$;

    -- Enable Realtime
    ALTER PUBLICATION supabase_realtime ADD TABLE weights;
  `,
});

if (error) {
  // The exec_sql RPC may not exist — fall back to instructions
  console.error("⚠️  Could not run migration automatically via RPC.\n");
  console.log("Run this SQL manually in your Supabase SQL editor:");
  console.log("https://supabase.com/dashboard/project/_/sql\n");
  console.log(`
CREATE TABLE IF NOT EXISTS weights (
  id            BIGSERIAL PRIMARY KEY,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sender_id     TEXT        NOT NULL,
  sender_name   TEXT,
  weight_kg     NUMERIC(6, 2) NOT NULL,
  weight_lbs    NUMERIC(6, 2),
  date          DATE        NOT NULL,
  raw_message   TEXT
);

CREATE INDEX IF NOT EXISTS idx_weights_sender_date
  ON weights (sender_id, date DESC);

ALTER TABLE weights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON weights
  FOR SELECT TO anon USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE weights;
  `.trim());
} else {
  console.log("✅ Migration complete. The `weights` table is ready.");
}
