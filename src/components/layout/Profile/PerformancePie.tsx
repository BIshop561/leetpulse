// components/ui/PerformancePie.tsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

type DataItem = { name: string; value: number };

type Props = {
  data: DataItem[];
  colors: string[];
};

export default function PerformancePie({ data, colors }: Props) {
  const hasSubmissions = data.length > 0 && data[0].value !== -1;

  return (
    <div className="bg-bg1 flex flex-1 flex-col p-5 border border-border rounded-xl h-[340px]">
      <h2 className="text-base font-semibold text-text_primary mb-3">
        Performance Insights
      </h2>
      {hasSubmissions ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="40%"
              outerRadius="70%"
              dataKey="value"
              stroke="var(--bg-1)"
              label
            >
              {data.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0];
                  return (
                    <div className="bg-bg2 text-text_primary flex flex-row gap-2 px-3 py-1.5 rounded-lg border border-border text-xs shadow-md">
                      <div>{item.name} submissions</div>
                      <div className="font-semibold">{item.value}%</div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex flex-1 items-center justify-center text-text_muted text-center text-sm px-4">
          Submit at least 1 solution to unlock accuracy insights.
        </div>
      )}
    </div>
  );
}
