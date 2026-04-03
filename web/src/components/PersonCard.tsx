import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Minus, User } from "lucide-react";
import { PersonStats } from "../types";

interface PersonCardProps {
  person: PersonStats;
  weeks: string[];
  index: number;
}

export function PersonCard({ person, weeks, index }: PersonCardProps) {
  const recentEntries = person.weeklyData
    .map((weight, i) => ({ label: weeks[i], weight, change: person.weeklyChanges[i] }))
    .filter((e) => e.weight !== null)
    .slice(-5)
    .reverse() as { label: string; weight: number; change: number | null }[];

  const getTrendIcon = () => {
    switch (person.trend) {
      case "down": return <TrendingDown className="w-5 h-5 text-green-500" />;
      case "up": return <TrendingUp className="w-5 h-5 text-red-500" />;
      default: return <Minus className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTrendColor = () => {
    switch (person.trend) {
      case "down": return "from-green-400 to-emerald-500";
      case "up": return "from-red-400 to-rose-500";
      default: return "from-gray-400 to-slate-500";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      className="glass rounded-3xl p-6 shadow-2xl shadow-purple-500/10 hover:shadow-purple-500/20 transition-all"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`bg-gradient-to-br ${getTrendColor()} p-2 rounded-full`}>
            <User className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-bold text-gray-800">{person.name}</h3>
        </div>
        {getTrendIcon()}
      </div>

      <div className="text-center mb-4">
        <p className="text-4xl font-bold text-gray-800">
          {person.currentWeight?.toFixed(2) ?? "—"}
          <span className="text-lg text-gray-400 ml-1">kg</span>
        </p>
        {person.totalChange !== null && (
          <p className={`text-sm font-medium ${
            person.totalChange < 0 ? "text-green-600" : person.totalChange > 0 ? "text-red-500" : "text-gray-500"
          }`}>
            {person.totalChange > 0 ? "+" : ""}{person.totalChange.toFixed(2)} kg ({person.percentChange?.toFixed(2)}%)
          </p>
        )}
      </div>

      <div className="flex items-end justify-center gap-1 h-12 mb-3">
        {person.weeklyData.map((weight, i) => {
          if (weight === null) {
            return <div key={i} className="w-6 bg-gray-200 rounded-t" style={{ height: "20%" }} />;
          }
          const allWeights = person.weeklyData.filter((w): w is number => w !== null);
          const min = Math.min(...allWeights);
          const max = Math.max(...allWeights);
          const range = max - min || 1;
          const height = ((weight - min) / range) * 70 + 30;
          return (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.3 }}
              className={`w-6 rounded-t ${
                i === person.weeklyData.length - 1
                  ? `bg-gradient-to-t ${getTrendColor()}`
                  : "bg-gray-300"
              }`}
            />
          );
        })}
      </div>

      <div className="flex justify-between text-xs text-gray-400">
        <span>4 weeks ago</span>
        <span>This week</span>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between text-sm">
        <div>
          <p className="text-gray-400">Consistency</p>
          <p className="font-semibold text-gray-700">{person.consistency.toFixed(0)}%</p>
        </div>
        {person.bestWeek && (
          <div className="text-right">
            <p className="text-gray-400">Best Week</p>
            <p className="font-semibold text-green-600">{person.bestWeek.change.toFixed(2)} kg</p>
          </div>
        )}
      </div>

      {recentEntries.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">Recent</p>
          <div className="space-y-1">
            {recentEntries.map((entry, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{entry.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{entry.weight.toFixed(1)} kg</span>
                  {entry.change !== null && (
                    <span className={`text-xs font-medium ${
                      entry.change < 0 ? "text-green-600" : entry.change > 0 ? "text-red-500" : "text-gray-400"
                    }`}>
                      {entry.change > 0 ? "+" : ""}{entry.change.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
