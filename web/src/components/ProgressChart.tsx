import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { PersonStats } from "../types";

interface ProgressChartProps {
  participants: PersonStats[];
  weeks: string[];
}

const COLORS = ["#8b5cf6", "#ec4899", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

export function ProgressChart({ participants, weeks }: ProgressChartProps) {
  const chartData = weeks.map((week, weekIndex) => {
    const dataPoint: Record<string, unknown> = { week };
    participants.forEach((person) => {
      dataPoint[person.name] = person.weeklyData[weekIndex];
    });
    return dataPoint;
  });

  return (
    <div className="glass rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Progress Over Time</h2>
      <div className="h-72 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="week" tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={{ stroke: "#d1d5db" }} />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 12 }}
              axisLine={{ stroke: "#d1d5db" }}
              domain={["dataMin - 5", "dataMax + 5"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255,255,255,0.95)",
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              }}
              formatter={(value: number) => [`${value.toFixed(2)} kg`, ""]}
            />
            <Legend />
            {participants.map((person, index) => (
              <Line
                key={person.id}
                type="monotone"
                dataKey={person.name}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={3}
                dot={{ fill: COLORS[index % COLORS.length], strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, strokeWidth: 0 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
