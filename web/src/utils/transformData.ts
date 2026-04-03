import { WeightRecord } from "../supabase";
import { DashboardStats, PersonStats } from "../types";

function getWednesdayOfWeek(date: Date): Date {
  const day = date.getDay();
  const diff = day >= 3 ? 3 - day : -(4 + day);
  const wednesday = new Date(date);
  wednesday.setDate(date.getDate() + diff);
  wednesday.setHours(0, 0, 0, 0);
  return wednesday;
}

function getLastWednesdays(count: number): Date[] {
  const wednesdays: Date[] = [];
  const today = new Date();
  const currentWednesday = getWednesdayOfWeek(today);

  for (let i = 0; i < count; i++) {
    const wednesday = new Date(currentWednesday);
    wednesday.setDate(currentWednesday.getDate() - i * 7);
    wednesdays.unshift(wednesday);
  }
  return wednesdays;
}

function formatWeekLabel(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getClosestWeight(weights: WeightRecord[], targetDate: Date): number | null {
  const target = targetDate.getTime();
  const weekInMs = 7 * 24 * 60 * 60 * 1000;
  let closest: WeightRecord | null = null;
  let minDiff = Infinity;

  for (const weight of weights) {
    const weightDate = new Date(weight.date).getTime();
    const diff = Math.abs(weightDate - target);
    if (diff <= weekInMs && diff < minDiff) {
      minDiff = diff;
      closest = weight;
    }
  }
  return closest ? closest.weight_kg : null;
}

function calculateTrend(totalChange: number | null): "down" | "up" | "stable" | "unknown" {
  if (totalChange === null) return "unknown";
  if (Math.abs(totalChange) < 0.5) return "stable";
  return totalChange < 0 ? "down" : "up";
}

export function transformWeightsToDashboard(
  weights: WeightRecord[],
  weeksToShow = 12
): DashboardStats {
  const wednesdays = getLastWednesdays(weeksToShow);
  const weekLabels = wednesdays.map(formatWeekLabel);

  const weightsBySender = new Map<string, WeightRecord[]>();
  for (const weight of weights) {
    if (!weightsBySender.has(weight.sender_id)) {
      weightsBySender.set(weight.sender_id, []);
    }
    weightsBySender.get(weight.sender_id)!.push(weight);
  }

  const participants: PersonStats[] = [];

  for (const [senderId, senderWeights] of weightsBySender) {
    senderWeights.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const weeklyData = wednesdays.map((wed) => getClosestWeight(senderWeights, wed));

    const weeklyChanges: (number | null)[] = [];
    for (let i = 0; i < weeklyData.length; i++) {
      if (i === 0 || weeklyData[i] === null || weeklyData[i - 1] === null) {
        weeklyChanges.push(null);
      } else {
        weeklyChanges.push(weeklyData[i]! - weeklyData[i - 1]!);
      }
    }

    const mostRecentWeight =
      senderWeights.length > 0 ? senderWeights[senderWeights.length - 1].weight_kg : null;

    const validWeights = weeklyData.filter((w) => w !== null);
    const currentWeight = mostRecentWeight;
    const startWeight = validWeights.length > 0 ? validWeights[0]! : null;
    const totalChange =
      currentWeight !== null && startWeight !== null ? currentWeight - startWeight : null;
    const percentChange =
      totalChange !== null && startWeight !== null ? (totalChange / startWeight) * 100 : null;
    const consistency = (validWeights.length / weeklyData.length) * 100;

    let bestWeek: { change: number; date: string } | null = null;
    for (let i = 0; i < weeklyChanges.length; i++) {
      const change = weeklyChanges[i];
      if (change !== null && change < 0) {
        if (!bestWeek || change < bestWeek.change) {
          bestWeek = { change, date: weekLabels[i] };
        }
      }
    }

    const name = senderWeights[0]?.sender_name || senderId;

    participants.push({
      name,
      id: senderId,
      currentWeight,
      startWeight,
      totalChange,
      percentChange,
      weeklyData,
      weeklyChanges,
      trend: calculateTrend(totalChange),
      consistency,
      bestWeek,
    });
  }

  const leaderboard = [...participants]
    .filter((p) => p.totalChange !== null)
    .sort((a, b) => (a.totalChange || 0) - (b.totalChange || 0));

  const biggestDrop =
    leaderboard.length > 0 && leaderboard[0].totalChange! < 0
      ? { name: leaderboard[0].name, change: leaderboard[0].totalChange! }
      : null;

  const mostConsistent = [...participants].sort((a, b) => b.consistency - a.consistency)[0];

  let longestStreak: { name: string; weeks: number } | null = null;
  for (const person of participants) {
    let currentStreak = 0;
    let maxStreak = 0;
    for (const weight of person.weeklyData) {
      if (weight !== null) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
    if (!longestStreak || maxStreak > longestStreak.weeks) {
      longestStreak = { name: person.name, weeks: maxStreak };
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    weeks: weekLabels,
    participants,
    leaderboard,
    highlights: {
      biggestDrop,
      mostConsistent: mostConsistent
        ? { name: mostConsistent.name, percentage: mostConsistent.consistency }
        : null,
      longestStreak,
    },
  };
}
