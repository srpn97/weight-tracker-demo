import { motion } from "framer-motion";
import { Flame, Award, TrendingDown } from "lucide-react";
import { DashboardStats } from "../types";

interface WeeklyHighlightsProps {
  highlights: DashboardStats["highlights"];
}

export function WeeklyHighlights({ highlights }: WeeklyHighlightsProps) {
  return (
    <div className="glass rounded-3xl p-8 shadow-2xl shadow-purple-500/10 h-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 This Week's Highlights</h2>
      <div className="space-y-4">
        {highlights.biggestDrop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-4 p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200 shadow-lg shadow-green-200/50"
          >
            <div className="bg-white p-3 rounded-xl shadow-md">
              <TrendingDown className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-green-600 font-medium">Biggest Drop</p>
              <p className="text-gray-800 font-semibold">
                {highlights.biggestDrop.name}{" "}
                <span className="text-green-600">({highlights.biggestDrop.change.toFixed(2)} kg)</span>
              </p>
            </div>
          </motion.div>
        )}
        {highlights.mostConsistent && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-4 p-5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-200 shadow-lg shadow-blue-200/50"
          >
            <div className="bg-white p-3 rounded-xl shadow-md">
              <Award className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-blue-600 font-medium">Most Consistent</p>
              <p className="text-gray-800 font-semibold">
                {highlights.mostConsistent.name}{" "}
                <span className="text-blue-600">({highlights.mostConsistent.percentage.toFixed(0)}% reported)</span>
              </p>
            </div>
          </motion.div>
        )}
        {highlights.longestStreak && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-4 p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border-2 border-orange-200 shadow-lg shadow-orange-200/50"
          >
            <div className="bg-white p-3 rounded-xl shadow-md">
              <Flame className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-orange-600 font-medium">Loss Streak</p>
              <p className="text-gray-800 font-semibold">
                {highlights.longestStreak.name}{" "}
                <span className="text-orange-600">(🔥 {highlights.longestStreak.weeks} weeks)</span>
              </p>
            </div>
          </motion.div>
        )}
        {!highlights.biggestDrop && !highlights.mostConsistent && !highlights.longestStreak && (
          <p className="text-gray-500 text-center py-4">No highlights yet. Keep logging those weights!</p>
        )}
      </div>
    </div>
  );
}
