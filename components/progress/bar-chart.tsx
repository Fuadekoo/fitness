"use client";

import { Table2, ChartColumn } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

export interface BarDatum {
  label: string;
  value: number;
  /** optional longer label for tooltip / table */
  detail?: string;
  highlight?: boolean;
}

interface Props {
  data: BarDatum[];
  /** unit for tooltip & table, e.g. "min" or "workouts" */
  unit: string;
  title: string;
  height?: number;
  className?: string;
}

function TooltipBox({
  active,
  payload,
  unit,
}: {
  active?: boolean;
  payload?: { payload: BarDatum }[];
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      <p className="text-muted-foreground">{d.detail ?? d.label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-semibold tabular-nums">
        <span className="size-2 rounded-[2px] bg-chart-1" aria-hidden />
        {d.value} {unit}
      </p>
    </div>
  );
}

/**
 * Single-series column chart. One validated hue (--chart-1), 24px max bar,
 * 4px rounded data-ends, recessive grid, per-bar tooltip and a table view.
 */
export function SimpleBarChart({ data, unit, title, height = 200, className }: Props) {
  const { t } = useI18n();
  const [view, setView] = useState<"chart" | "table">("chart");
  const max = Math.max(...data.map((d) => d.value));
  const empty = max === 0;

  return (
    <figure className={cn("relative", className)}>
      <div className="absolute -top-11 right-0 flex rounded-full border p-0.5">
        <button
          type="button"
          onClick={() => setView("chart")}
          aria-pressed={view === "chart"}
          aria-label={t("progress.chart.chartView", { title })}
          className={cn("rounded-full p-1.5", view === "chart" ? "bg-muted text-foreground" : "text-muted-foreground")}
        >
          <ChartColumn className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setView("table")}
          aria-pressed={view === "table"}
          aria-label={t("progress.chart.tableView", { title })}
          className={cn("rounded-full p-1.5", view === "table" ? "bg-muted text-foreground" : "text-muted-foreground")}
        >
          <Table2 className="size-3.5" />
        </button>
      </div>

      {view === "chart" ? (
        <div style={{ height }} className="relative" aria-hidden={false}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }} barCategoryGap="22%">
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={({ x, y, payload, index }) => (
                  <text
                    x={x}
                    y={Number(y) + 12}
                    textAnchor="middle"
                    fontSize={11}
                    fill={data[index]?.highlight ? "var(--foreground)" : "var(--muted-foreground)"}
                    fontWeight={data[index]?.highlight ? 700 : 400}
                  >
                    {payload.value}
                  </text>
                )}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                domain={[0, empty ? 10 : "auto"]}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.6, radius: 6 }}
                content={(p) => (
                  <TooltipBox
                    active={p.active}
                    payload={p.payload as unknown as { payload: BarDatum }[] | undefined}
                    unit={unit}
                  />
                )}
              />
              <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
          {empty && (
            <p className="absolute inset-0 grid place-items-center pb-6 text-sm text-muted-foreground">
              {t("progress.chart.empty")}
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border" style={{ minHeight: height }}>
          <table className="w-full text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium">
                  {t("progress.chart.period")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  {unit}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.detail ?? d.label} className="border-t">
                  <td className={cn("px-3 py-1.5", d.highlight && "font-semibold")}>{d.detail ?? d.label}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{d.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <figcaption className="sr-only">
        {title}. {data.map((d) => `${d.detail ?? d.label}: ${d.value} ${unit}`).join("; ")}.
      </figcaption>
    </figure>
  );
}
