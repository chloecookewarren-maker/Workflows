import React, { useMemo } from 'react';
import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  Customized,
} from 'recharts';

export type TimePoint = { time: string | number; [seriesKey: string]: number | string };

export interface SeriesDef {
  id: string;
  name: string;
  color: string;
  data: { time: string | number; value: number }[];
}

export interface ChartEvent {
  id: string;
  time: string;
  name: string;
}

interface TimeSeriesChartProps {
  series: SeriesDef[];
  height?: number | string;
  grid?: boolean;
  brush?: boolean;
  events?: ChartEvent[];
}

function mergeSeries(series: SeriesDef[]): TimePoint[] {
  const allTimes = new Set<string | number>();
  for (const s of series) {
    for (const p of s.data) allTimes.add(p.time);
  }
  const times = Array.from(allTimes).sort((a, b) => {
    const aNum = typeof a === 'number' ? a : Date.parse(String(a));
    const bNum = typeof b === 'number' ? b : Date.parse(String(b));
    return aNum - bNum;
  });
  return times.map((t) => {
    const point: TimePoint = { time: t };
    for (const s of series) {
      const match = s.data.find((p) => p.time === t);
      if (match) point[s.id] = match.value;
    }
    return point;
  });
}

export function TimeSeriesChart({ series, height = '100%', grid = true, brush = false, events = [] }: TimeSeriesChartProps) {
  const data = useMemo(() => mergeSeries(series), [series]);

  // Convert events to the right time format for the chart
  const chartEvents = useMemo(() => {
    return events.map(event => ({
      ...event,
      time: new Date(event.time).toISOString().slice(0, 16).replace('T', ' ')
    }));
  }, [events]);

  // Customized overlay to draw vertical lines (from triangle apex up) and triangles centered on events
  const EventMarkers = (props: any) => {
    const { xAxisMap, offset } = props;
    if (!xAxisMap || !offset) return null;
    const axisKey = Object.keys(xAxisMap)[0];
    const xAxis = (xAxisMap as any)[axisKey];
    const scale = xAxis?.scale;
    if (typeof scale !== 'function') return null;

    const baseY = offset.top + offset.height; // x-axis baseline
    const baseWidth = 14; // triangle base width (reduced by 2px)
    const heightPx = 14;  // triangle height (reduced by 2px)

    // Calculate custom positions: start at center, space out more towards right
    const chartWidth = offset.width;
    const getCustomX = (index: number, total: number) => {
      if (total === 1) return chartWidth * 0.5; // Single event at center
      
      // Non-uniform distribution: start at 50% and spread towards right
      // Positions get progressively more spaced out towards the right
      const positions = [];
      const startPos = 0.5; // Start at center (50%)
      const endPos = 0.95;  // End near right edge (95%)
      
      for (let i = 0; i < total; i++) {
        if (i === 0) {
          positions.push(startPos);
        } else {
          // Non-linear spacing - more compressed at start, more spaced towards end
          const progress = i / (total - 1);
          const acceleratedProgress = Math.pow(progress, 1.8); // Accelerate towards right
          const position = startPos + (endPos - startPos) * acceleratedProgress;
          positions.push(position);
        }
      }
      
      return chartWidth * positions[index];
    };

    return (
      <g>
        {chartEvents.map((ev, index) => {
          const customX = getCustomX(index, chartEvents.length);
          const x = offset.left + customX;
          const leftX = x - baseWidth / 2;
          const rightX = x + baseWidth / 2;
          const apexY = baseY - heightPx;
          const points = `${leftX},${baseY} ${rightX},${baseY} ${x},${apexY}`;

          return (
            <g key={ev.id}>
              {/* vertical line from triangle apex to top of plot area - 1px dotted */}
              <line 
                x1={x} 
                y1={apexY} 
                x2={x} 
                y2={offset.top} 
                stroke="#3C5FFB" 
                strokeWidth={1} 
                strokeDasharray="2,2"
              />
              {/* triangle at axis */}
              <polygon points={points} fill="#3C5FFB" />
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div className="w-full h-full relative">
      <ResponsiveContainer width="100%" height={height}>
        <ReLineChart data={data} margin={{ top: 8, right: 16, bottom: 24, left: 0 }}>
          {grid && <CartesianGrid stroke="rgba(83,88,127,0.16)" strokeDasharray="4 4" />}
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12, fill: 'rgba(0,0,0,0.55)' }}
            tickMargin={8}
          />
          <YAxis tick={{ fontSize: 12, fill: 'rgba(0,0,0,0.55)' }} width={48} />
          <Tooltip contentStyle={{ fontSize: 12 }} />

          {series.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              dot={false}
              strokeWidth={2.5}
              isAnimationActive={false}
              connectNulls
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {brush && <Brush dataKey="time" height={20} travellerWidth={8} stroke="#C6C6C6" />}
          {/* Draw vertical lines and triangles centered on events */}
          {chartEvents.length > 0 && <Customized component={<EventMarkers />} />}
        </ReLineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TimeSeriesChart;
