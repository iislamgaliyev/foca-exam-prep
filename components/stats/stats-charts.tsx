"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { formatDuration, formatShortDate } from "@/lib/format";
import { PASS_PERCENT } from "@/lib/quiz";
import type { DailyStudy, QuizPoint, TopicTime } from "@/lib/stats";

// Cream theme colours (see app/globals.css): terracotta, sage, amber, ink.
const LEARN = "#C9714A";
const REVIEW = "#7A9A6E";
const GRID = "#E9E0D1";
const AXIS = "#74695C";
const INK = "#3A332B";

const axisProps = { stroke: AXIS, fontSize: 12, tickLine: false, axisLine: false } as const;
const tooltipStyle = {
  contentStyle: { background: "#FFFDF8", border: `1px solid ${GRID}`, borderRadius: 12, color: INK, fontSize: 13 },
  labelStyle: { color: INK, fontWeight: 600 },
} as const;

const minutes = (seconds: number) => Math.round((seconds / 60) * 10) / 10;
const dayLabel = (isoDate: string) => formatShortDate(new Date(`${isoDate}T12:00:00Z`));
const tooltipDuration = (value: unknown, name: unknown) =>
  [formatDuration(Number(value) * 60), String(name)] as [string, string];

/** Stacked bars: learning and review minutes per day. */
export function DailyStudyChart({ data }: { data: DailyStudy[] }) {
  const rows = data.map((d) => ({ day: dayLabel(d.date), learn: minutes(d.learnSeconds), review: minutes(d.reviewSeconds) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="day" {...axisProps} interval="preserveStartEnd" minTickGap={12} />
        <YAxis {...axisProps} allowDecimals={false} unit=" m" width={56} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "#F3ECE0" }} formatter={tooltipDuration} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: AXIS }} />
        <Bar dataKey="learn" name="Learning" stackId="time" fill={LEARN} radius={[0, 0, 0, 0]} maxBarSize={36} />
        <Bar dataKey="review" name="Reviews" stackId="time" fill={REVIEW} radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Horizontal stacked bars: learning and review minutes per topic. */
export function TopicTimeChart({ data }: { data: TopicTime[] }) {
  const rows = data.map((t) => ({
    topic: `${t.number}. ${t.title.length > 28 ? `${t.title.slice(0, 27)}…` : t.title}`,
    learn: minutes(t.learnSeconds),
    review: minutes(t.reviewSeconds),
  }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, rows.length * 38 + 48)}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" {...axisProps} allowDecimals={false} unit=" m" />
        <YAxis type="category" dataKey="topic" {...axisProps} width={190} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "#F3ECE0" }} formatter={tooltipDuration} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: AXIS }} />
        <Bar dataKey="learn" name="Learning" stackId="time" fill={LEARN} maxBarSize={22} />
        <Bar dataKey="review" name="Reviews" stackId="time" fill={REVIEW} radius={[0, 6, 6, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

type ScorePoint = QuizPoint & { index: number };

function ScoreTooltip({ active, payload }: { active?: boolean; payload?: { payload: ScorePoint }[] }) {
  const point = active ? payload?.[0]?.payload : undefined;
  if (!point) return null;
  return (
    <div style={tooltipStyle.contentStyle} className="px-3 py-2 shadow-soft">
      <p className="font-semibold">
        {point.topicNumber}. {point.topicTitle}
      </p>
      <p>
        {point.kind === "REVIEW" ? "Review" : "Practice"} · {point.score}/{point.total} ({point.percent}%) ·{" "}
        {point.passed ? "passed" : "not passed"}
      </p>
      <p style={{ color: AXIS }}>{formatShortDate(new Date(point.at))}</p>
    </div>
  );
}

/** Every quiz attempt in order (x = attempt number, y = score %), with the pass line. */
export function QuizScoreChart({ data }: { data: QuizPoint[] }) {
  const points: ScorePoint[] = data.map((p, i) => ({ ...p, index: i + 1 }));
  const practice = points.filter((p) => p.kind === "LEARN");
  const review = points.filter((p) => p.kind === "REVIEW");
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ScatterChart margin={{ top: 8, right: 16, bottom: 0, left: -12 }}>
        <CartesianGrid stroke={GRID} />
        <XAxis
          type="number"
          dataKey="index"
          name="Attempt"
          {...axisProps}
          allowDecimals={false}
          domain={[0.5, Math.max(1, points.length) + 0.5]}
          // One tick per attempt while they fit; otherwise Recharts picks whole numbers.
          ticks={points.length <= 12 ? points.map((p) => p.index) : undefined}
          tickFormatter={(v: number) => (Number.isInteger(v) ? `#${v}` : "")}
        />
        <YAxis type="number" dataKey="percent" name="Score" {...axisProps} domain={[0, 100]} unit="%" width={56} />
        <ZAxis range={[70, 70]} />
        <ReferenceLine
          y={PASS_PERCENT}
          stroke="#D9A441"
          strokeDasharray="5 4"
          label={{ value: "Pass", position: "insideTopRight", fill: "#6B4C12", fontSize: 12 }}
        />
        <Tooltip content={<ScoreTooltip />} cursor={{ strokeDasharray: "3 3", stroke: GRID }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: AXIS }} />
        <Scatter name="Practice quiz" data={practice} fill={LEARN} />
        <Scatter name="Review quiz" data={review} fill={REVIEW} shape="diamond" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
