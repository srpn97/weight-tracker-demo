import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Header } from "./components/Header";
import { ProgressChart } from "./components/ProgressChart";
import { Leaderboard } from "./components/Leaderboard";
import { WeeklyHighlights } from "./components/WeeklyHighlights";
import { PersonCard } from "./components/PersonCard";
import { DashboardStats } from "./types";
import { supabase, getRecentWeights } from "./supabase";
import { transformWeightsToDashboard } from "./utils/transformData";

function App() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const weights = await getRecentWeights(12);
      setData(transformWeightsToDashboard(weights, 12));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel("weights-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "weights" }, () => {
        loadData();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-white border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white/90 backdrop-blur rounded-2xl p-8 text-center">
          <p className="text-red-500 text-lg">😕 {error || "No data available"}</p>
          <p className="text-gray-500 mt-2">Check your Supabase connection or run: npm run seed</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <Header generatedAt={data.generatedAt} />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <ProgressChart participants={data.participants} weeks={data.weeks} />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Leaderboard participants={data.leaderboard} />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <WeeklyHighlights highlights={data.highlights} />
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-2xl font-bold text-white mb-6 drop-shadow-lg">👥 Individual Progress</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.participants.map((person, index) => (
              <PersonCard key={person.id} person={person} weeks={data.weeks} index={index} />
            ))}
          </div>
        </motion.div>

        <footer className="text-center text-white/70 text-sm py-8 font-medium">
          Last updated {new Date(data.generatedAt).toLocaleString()}
        </footer>
      </div>
    </div>
  );
}

export default App;
