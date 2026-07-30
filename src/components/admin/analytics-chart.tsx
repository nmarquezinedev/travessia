"use client";
import { Area,AreaChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis } from "recharts";
import type { DailyAnalytics } from "@/lib/analytics";

export function AnalyticsChart({ data }: { data: DailyAnalytics[] }) {
  return <div className="h-72 w-full min-w-0 sm:h-80"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ left: -24, right: 8 }}>
    <defs><linearGradient id="views" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#806a87" stopOpacity=".35"/><stop offset="1" stopColor="#806a87" stopOpacity=".02"/></linearGradient></defs>
    <CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{ fontSize: 12 }}/><YAxis allowDecimals={false} tick={{ fontSize: 12 }}/><Tooltip/>
    <Area type="monotone" dataKey="views" name="Visualizações" stroke="#806a87" fill="url(#views)"/><Area type="monotone" dataKey="clicks" name="Cliques" stroke="#c28d78" fill="transparent"/>
  </AreaChart></ResponsiveContainer></div>;
}
