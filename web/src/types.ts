export interface PersonStats {
  name: string;
  id: string;
  currentWeight: number | null;
  startWeight: number | null;
  totalChange: number | null;
  percentChange: number | null;
  weeklyData: (number | null)[];
  weeklyChanges: (number | null)[];
  trend: 'down' | 'up' | 'stable' | 'unknown';
  consistency: number;
  bestWeek: { change: number; date: string } | null;
}

export interface DashboardStats {
  generatedAt: string;
  weeks: string[];
  participants: PersonStats[];
  leaderboard: PersonStats[];
  highlights: {
    biggestDrop: { name: string; change: number } | null;
    mostConsistent: { name: string; percentage: number } | null;
    longestStreak: { name: string; weeks: number } | null;
  };
}
