import { motion } from "framer-motion";
import { Trophy, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { PersonStats } from "../types";

interface LeaderboardProps {
  participants: PersonStats[];
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function Leaderboard({ participants }: LeaderboardProps) {
  return (
    <div className="glass rounded-3xl p-8 shadow-2xl shadow-purple-500/10 h-full">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-7 h-7 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-800">Leaderboard</h2>
      </div>
      <p className="text-sm text-gray-600 mb-6 font-medium">Ranked by % weight change</p>
      <div className="space-y-3">
        {participants.map((person, index) => (
          <motion.div
            key={person.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-center justify-between p-4 rounded-2xl transition-all hover:scale-[1.02] ${
              index === 0
                ? "bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 shadow-lg shadow-yellow-200/50"
                : "bg-white/80 border border-gray-200 shadow-md hover:shadow-lg"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{MEDALS[index] || `${index + 1}.`}</span>
              <div>
                <p className="font-semibold text-gray-800">{person.name}</p>
                <p className="text-sm text-gray-500">
                  {person.startWeight?.toFixed(2)} → {person.currentWeight?.toFixed(2)} kg
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {person.trend === "down" && <TrendingDown className="w-5 h-5 text-green-500" />}
              {person.trend === "up" && <TrendingUp className="w-5 h-5 text-red-500" />}
              {person.trend === "stable" && <Minus className="w-5 h-5 text-gray-400" />}
              <span
                className={`font-bold ${
                  (person.percentChange ?? 0) < 0
                    ? "text-green-600"
                    : (person.percentChange ?? 0) > 0
                      ? "text-red-500"
                      : "text-gray-500"
                }`}
              >
                {(person.percentChange ?? 0) > 0 ? "+" : ""}
                {person.percentChange?.toFixed(2)}%
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
