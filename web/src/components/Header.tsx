import { motion } from "framer-motion";
import { Scale } from "lucide-react";

interface HeaderProps {
  generatedAt: string;
}

export function Header({ generatedAt }: HeaderProps) {
  const date = new Date(generatedAt);
  const weekNumber = Math.ceil(date.getDate() / 7);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-3xl p-8 shadow-2xl shadow-purple-500/10"
    >
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-4 rounded-2xl shadow-lg">
            <Scale className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Weight Challenge
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Week {weekNumber} • {date.getFullYear()}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Last updated</p>
          <p className="text-gray-700 font-semibold mt-1">
            {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </p>
        </div>
      </div>
    </motion.header>
  );
}
