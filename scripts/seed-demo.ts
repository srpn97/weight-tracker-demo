/**
 * Seeds the database with fake data for demo purposes.
 *
 * Generates 5 fake participants with ~12 weeks of realistic weight data.
 * Safe to run multiple times — clears existing demo data first.
 *
 * Run with:
 *   npx tsx scripts/seed-demo.ts
 */
import { supabase } from "../src/supabase.js";

const DEMO_PARTICIPANTS = [
  { senderId: "demo-alex", name: "Alex" },
  { senderId: "demo-jordan", name: "Jordan" },
  { senderId: "demo-morgan", name: "Morgan" },
  { senderId: "demo-taylor", name: "Taylor" },
  { senderId: "demo-casey", name: "Casey" },
];

const WEEKS_BACK = 12;

function getLastWednesdays(count: number): Date[] {
  const wednesdays: Date[] = [];
  const today = new Date();
  const day = today.getDay();
  const lastWed = new Date(today);
  lastWed.setDate(today.getDate() - ((day + 4) % 7));
  lastWed.setHours(12, 0, 0, 0);

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(lastWed);
    d.setDate(lastWed.getDate() - i * 7);
    wednesdays.push(d);
  }
  return wednesdays;
}

function jitter(value: number, range: number): number {
  return Math.round((value + (Math.random() - 0.5) * range) * 10) / 10;
}

const wednesdays = getLastWednesdays(WEEKS_BACK);

// Generate realistic weight trajectories
const startWeights: Record<string, number> = {
  "demo-alex": 92.0,
  "demo-jordan": 78.5,
  "demo-morgan": 105.2,
  "demo-taylor": 83.0,
  "demo-casey": 118.6,
};

// Weekly trend: negative = losing, positive = gaining
const weeklyTrend: Record<string, number> = {
  "demo-alex": -0.4,
  "demo-jordan": -0.3,
  "demo-morgan": -0.6,
  "demo-taylor": 0.1,
  "demo-casey": -0.5,
};

// Some participants skip some weeks (consistency varies)
const consistency: Record<string, number> = {
  "demo-alex": 0.9,
  "demo-jordan": 0.75,
  "demo-morgan": 1.0,
  "demo-taylor": 0.6,
  "demo-casey": 0.85,
};

console.log("🌱 Seeding demo data...\n");

// Clear existing demo data
const { error: deleteError } = await supabase
  .from("weights")
  .delete()
  .like("sender_id", "demo-%");

if (deleteError) {
  console.error("❌ Failed to clear existing demo data:", deleteError.message);
  process.exit(1);
}

const entries = [];

for (const participant of DEMO_PARTICIPANTS) {
  let weight = startWeights[participant.senderId];
  const trend = weeklyTrend[participant.senderId];
  const rate = consistency[participant.senderId];

  for (const wednesday of wednesdays) {
    weight = jitter(weight + trend, 0.8);
    weight = Math.max(50, Math.min(200, weight));

    // Skip some weeks based on consistency
    if (Math.random() > rate) continue;

    const dateStr = wednesday.toISOString().split("T")[0];
    const lbs = Math.round(weight * 2.20462 * 10) / 10;

    entries.push({
      sender_id: participant.senderId,
      sender_name: participant.name,
      weight_kg: weight,
      weight_lbs: lbs,
      date: dateStr,
      raw_message: `/w ${weight} kg`,
    });
  }
}

const { error: insertError } = await supabase.from("weights").insert(entries);

if (insertError) {
  console.error("❌ Failed to insert demo data:", insertError.message);
  process.exit(1);
}

console.log(`✅ Seeded ${entries.length} weight entries for ${DEMO_PARTICIPANTS.length} participants`);
console.log("   Participants:", DEMO_PARTICIPANTS.map((p) => p.name).join(", "));
console.log("\n💡 The dashboard will now show this demo data.");
console.log("   To clear it: run this script again (it clears before re-seeding).");
