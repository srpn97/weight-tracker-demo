import { createPoller } from "imessage-bot";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { upsertWeight, getWeightHistory } from "./supabase.js";

// ─── Load config ────────────────────────────────────────────────────────────

const CONFIG_PATH = join(process.cwd(), "config.json");

if (!existsSync(CONFIG_PATH)) {
  console.error("❌ config.json not found.");
  console.error("   Run: cp config.example.json config.json");
  console.error("   Then fill in your chatGuid and participant names.");
  process.exit(1);
}

interface Config {
  chatGuid: string;
  pollIntervalMs?: number;
  participants: { senderId: string; name: string }[];
}

const config: Config = JSON.parse(readFileSync(CONFIG_PATH, "utf-8"));

if (!config.chatGuid || config.chatGuid === "PASTE_YOUR_CHAT_GUID_HERE") {
  console.error("❌ chatGuid is not set in config.json.");
  console.error("   Run: npm run find-chats");
  console.error("   Then paste the correct GUID into config.json.");
  process.exit(1);
}

// Build sender ID → name map from config
const senderNames: Record<string, string> = {};
for (const p of config.participants) {
  senderNames[p.senderId] = p.name;
}

// ─── Command parser ──────────────────────────────────────────────────────────

type Command =
  | { type: "log"; kg: number; lbs: number | null; showLast: number | null }
  | { type: "showLast"; count: number }
  | { type: "showAll" };

/**
 * Parse a /w command from message text.
 *
 * Supported formats:
 *   /w 75.5              → log 75.5 kg
 *   /w 166 lbs           → log in pounds (converted to kg)
 *   /w 75.5 last 5       → log + show last 5 entries
 *   /w last 5            → show last 5 entries
 *   /w show              → show last 5 entries
 *   /w all               → show full history
 */
function parseCommand(text: string): Command | null {
  const t = text.trim();

  if (/^\/(?:w|weight)\s+show\s*$/i.test(t)) return { type: "showLast", count: 5 };
  if (/^\/(?:w|weight)\s+all\s*$/i.test(t)) return { type: "showAll" };

  const lastMatch = t.match(/^\/(?:w|weight)\s+last\s+(\d+)\s*$/i);
  if (lastMatch) return { type: "showLast", count: parseInt(lastMatch[1]) };

  const logMatch = t.match(
    /^\/(?:w|weight)\s+(\d+(?:\.\d+)?)\s*(kgs|kg|lbs|lb)?\s*(?:last\s+(\d+))?\s*$/i
  );
  if (logMatch) {
    const value = parseFloat(logMatch[1]);
    const unit = (logMatch[2] || "kg").toLowerCase();
    const showLast = logMatch[3] ? parseInt(logMatch[3]) : null;

    let kg: number;
    let lbs: number | null = null;

    if (unit === "lbs" || unit === "lb") {
      lbs = value;
      kg = Math.round(value * 0.453592 * 100) / 100;
    } else {
      kg = value;
    }

    if (kg < 30 || kg > 300) return null;
    return { type: "log", kg, lbs, showLast };
  }

  return null;
}

// ─── History reply formatter ─────────────────────────────────────────────────

function formatHistory(
  name: string,
  entries: { date: string; weight_kg: number }[],
  header: string
): string {
  if (entries.length === 0) return `📭 No entries found for ${name}.`;

  const lines = [header, ""];
  for (let i = 0; i < entries.length; i++) {
    const { date, weight_kg } = entries[i];
    const label = new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    let delta = "";
    if (i < entries.length - 1) {
      const diff = weight_kg - entries[i + 1].weight_kg;
      delta = `  ${diff > 0 ? "↑" : diff < 0 ? "↓" : "–"} ${diff > 0 ? "+" : ""}${diff.toFixed(1)}`;
    }
    lines.push(`${label}  ${weight_kg.toFixed(1)} kg${delta}`);
  }
  return lines.join("\n");
}

// ─── Bot ─────────────────────────────────────────────────────────────────────

const bot = createPoller({
  chatGuid: config.chatGuid,
  pollIntervalMs: config.pollIntervalMs ?? 10_000,

  onReady: ({ chatGuid, stateFile }) => {
    console.log("⚖️  Weight Tracker Daemon started");
    console.log(`   Chat  : ${chatGuid}`);
    console.log(`   State : ${stateFile}`);
    console.log(`   Poll  : every ${(config.pollIntervalMs ?? 10_000) / 1000}s`);
    console.log("   Participants:", config.participants.map((p) => p.name).join(", "));
    console.log("\n✨ Listening for /w commands...\n");
  },

  onMessage: async ({ message, reply }) => {
    const command = parseCommand(message.text);
    if (!command) return;

    const senderName = senderNames[message.senderId] || message.senderId;
    const dateStr = new Date(message.date).toISOString().split("T")[0];

    // Show commands
    if (command.type === "showLast" || command.type === "showAll") {
      const limit = command.type === "showAll" ? undefined : command.count;
      const history = await getWeightHistory(message.senderId, limit);
      const header =
        command.type === "showAll"
          ? `📊 ${senderName}'s full history (${history.length} entries):`
          : `📊 ${senderName}'s last ${command.count} entries:`;
      await reply(formatHistory(senderName, history, header));
      return;
    }

    // Log weight
    await upsertWeight({
      sender_id: message.senderId,
      sender_name: senderName,
      weight_kg: command.kg,
      weight_lbs: command.lbs,
      date: dateStr,
      raw_message: message.text,
    });

    console.log(`✅ ${senderName} logged ${command.kg} kg on ${dateStr}`);

    // Optionally reply with last N entries
    if (command.showLast !== null) {
      const history = await getWeightHistory(message.senderId, command.showLast);
      await reply(
        formatHistory(senderName, history, `📊 ${senderName}'s last ${command.showLast} entries:`)
      );
    }
  },

  onError: (err) => {
    console.error("❌ Bot error:", err.message);
  },
});

bot.start();
