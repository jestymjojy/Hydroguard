import React, { useState, useMemo } from 'react';
import { DrainageSensor, HistoricalDataPoint } from '../types';
import { generateSensorHistoricalData } from '../data/mockSensors';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  TrendingUp,
  Layers,
  Waves,
  CloudRain,
  Calendar,
  AlertTriangle,
  Info,
  Clock,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

interface HistoricalChartsProps {
  sensor: DrainageSensor;
  onSensorChange: (sensorId: string) => void;
  allSensors: DrainageSensor[];
}

export const HistoricalCharts: React.FC<HistoricalChartsProps> = ({
  sensor,
  onSensorChange,
  allSensors,
}) => {
  const [timeframe, setTimeframe] = useState<'6h' | '24h' | '7d' | '30d'>('24h');
  const [chartMode, setChartMode] = useState<'water_soil' | 'hydrograph' | 'capacity'>('water_soil');

  const historyData = useMemo(() => {
    return generateSensorHistoricalData(sensor, timeframe);
  }, [sensor, timeframe]);

  // Calculate statistics
  const maxWater = useMemo(() => {
    return Math.max(...historyData.map((d) => d.waterLevelCm));
  }, [historyData]);

  const maxRain = useMemo(() => {
    return Math.max(...historyData.map((d) => d.rainfallMmHr));
  }, [historyData]);

  const avgSoil = useMemo(() => {
    const sum = historyData.reduce((acc, curr) => acc + curr.soilDepositionCm, 0);
    return Math.round(sum / historyData.length);
  }, [historyData]);

  const currentCapacity = Math.max(
    0,
    100 -
      Math.round(
        ((sensor.currentWaterLevelCm + sensor.soilDepositionCm) / sensor.maxDepthCm) * 100
      )
  );

  return (
    <div id="historical-analytics-container" className="space-y-4">
      {/* Top Filter and Station Selector Bar */}
      <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#2d3a3a]">
              Historical Telemetry & Hydrograph Trends
            </h3>
            <p className="text-xs text-[#5f706b]">
              Sensor data logs analyzing rainfall response, water surges, and sediment build-up
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Station Selector Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-[#2d3a3a]">
            <span className="text-[#5f706b] hidden sm:inline">Station:</span>
            <select
              id="sensor-history-select"
              value={sensor.id}
              onChange={(e) => onSensorChange(e.target.value)}
              className="bg-[#f4f7f5] border border-[#d8e2dc] text-[#2d3a3a] rounded-xl px-2.5 py-1.5 font-semibold text-xs focus:outline-none focus:border-[#3b6e64] cursor-pointer"
            >
              {allSensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} - {s.name.substring(0, 24)}...
                </option>
              ))}
            </select>
          </div>

          {/* Timeframe Selector */}
          <div className="flex bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-1 text-xs text-[#5f706b]">
            {(['6h', '24h', '7d', '30d'] as const).map((tf) => (
              <button
                key={tf}
                id={`timeframe-btn-${tf}`}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg transition-all uppercase font-semibold cursor-pointer ${
                  timeframe === tf
                    ? 'bg-[#3b6e64] text-white shadow-xs'
                    : 'hover:text-[#2d3a3a]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Highlights Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Peak Water Level */}
        <div className="bg-white border border-[#dce5e0] rounded-2xl p-3 shadow-xs">
          <div className="flex items-center justify-between text-[#5f706b] text-xs mb-1">
            <span className="flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-[#2a7b8e]" /> Peak Water Level
            </span>
            <span className="text-[10px] text-[#839791] font-mono">{timeframe}</span>
          </div>
          <div className="text-xl font-black text-[#2d3a3a] font-mono flex items-baseline gap-1">
            {maxWater} <span className="text-xs font-normal text-[#5f706b]">cm</span>
          </div>
          <div className="text-[11px] text-[#2a7b8e] mt-1 flex items-center gap-1 font-semibold">
            <span>{Math.round((maxWater / sensor.maxDepthCm) * 100)}% of total pipe</span>
          </div>
        </div>

        {/* Soil Deposition Bed */}
        <div className="bg-white border border-[#dce5e0] rounded-2xl p-3 shadow-xs">
          <div className="flex items-center justify-between text-[#5f706b] text-xs mb-1">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#966844]" /> Soil Deposition
            </span>
            <span className="text-[10px] text-[#839791] font-mono">Current</span>
          </div>
          <div className="text-xl font-black text-[#87552f] font-mono flex items-baseline gap-1">
            {sensor.soilDepositionCm} <span className="text-xs font-normal text-[#5f706b]">cm</span>
          </div>
          <div className="text-[11px] text-[#87552f] mt-1 font-semibold">
            {Math.round((sensor.soilDepositionCm / sensor.maxDepthCm) * 100)}% capacity lost to mud
          </div>
        </div>

        {/* Peak Rainfall */}
        <div className="bg-white border border-[#dce5e0] rounded-2xl p-3 shadow-xs">
          <div className="flex items-center justify-between text-[#5f706b] text-xs mb-1">
            <span className="flex items-center gap-1">
              <CloudRain className="w-3.5 h-3.5 text-[#3b6e64]" /> Peak Rainfall
            </span>
            <span className="text-[10px] text-[#839791] font-mono">{timeframe}</span>
          </div>
          <div className="text-xl font-black text-[#2d3a3a] font-mono flex items-baseline gap-1">
            {maxRain} <span className="text-xs font-normal text-[#5f706b]">mm/h</span>
          </div>
          <div className="text-[11px] text-[#5f706b] mt-1">
            {maxRain > 15 ? 'Torrential Cloudburst' : 'Moderate Downpour'}
          </div>
        </div>

        {/* Free Buffer Capacity */}
        <div className="bg-white border border-[#dce5e0] rounded-2xl p-3 shadow-xs">
          <div className="flex items-center justify-between text-[#5f706b] text-xs mb-1">
            <span className="flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-[#3b7e5c]" /> Free Headroom
            </span>
            <span className="text-[10px] text-[#839791] font-mono">Now</span>
          </div>
          <div className={`text-xl font-black font-mono flex items-baseline gap-1 ${
            currentCapacity < 15 ? 'text-[#c04b36]' : currentCapacity < 35 ? 'text-[#b8772a]' : 'text-[#3b7e5c]'
          }`}>
            {currentCapacity}% <span className="text-xs font-normal text-[#5f706b]">buffer</span>
          </div>
          <div className="text-[11px] mt-1 font-semibold">
            {currentCapacity < 15 ? '⚠️ Flood spill imminent' : 'Safe buffer margins'}
          </div>
        </div>
      </div>

      {/* Chart View Switcher */}
      <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between border-b border-[#edf2ee] pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <button
              id="chart-mode-water-soil"
              onClick={() => setChartMode('water_soil')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                chartMode === 'water_soil'
                  ? 'bg-[#3b6e64] text-white shadow-xs'
                  : 'bg-[#f4f7f5] text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              Water Level vs Soil Deposition (cm)
            </button>
            <button
              id="chart-mode-hydrograph"
              onClick={() => setChartMode('hydrograph')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                chartMode === 'hydrograph'
                  ? 'bg-[#3b6e64] text-white shadow-xs'
                  : 'bg-[#f4f7f5] text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              Rainfall vs Flow Velocity Hydrograph
            </button>
            <button
              id="chart-mode-capacity"
              onClick={() => setChartMode('capacity')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                chartMode === 'capacity'
                  ? 'bg-[#3b6e64] text-white shadow-xs'
                  : 'bg-[#f4f7f5] text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              Capacity Utilization (%)
            </button>
          </div>

          <span className="text-xs text-[#5f706b]">
            Total Conduit Depth: <b className="text-[#2d3a3a]">{sensor.maxDepthCm} cm</b>
          </span>
        </div>

        {/* Primary Chart Canvas */}
        <div className="h-72 sm:h-80 w-full bg-[#fbfdfb] border border-[#e2e8e4] rounded-2xl p-2 pt-4">
          {chartMode === 'water_soil' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={historyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2a7b8e" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#2a7b8e" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#966844" stopOpacity={0.9} />
                    <stop offset="95%" stopColor="#966844" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8eee9" />
                <XAxis dataKey="timeLabel" stroke="#7a8c86" tick={{ fontSize: 11 }} />
                <YAxis
                  stroke="#7a8c86"
                  domain={[0, sensor.maxDepthCm + 20]}
                  unit="cm"
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dce5e0',
                    borderRadius: '16px',
                    color: '#2d3a3a',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {/* Alert Threshold Line */}
                <ReferenceLine
                  y={Math.round(sensor.maxDepthCm * 0.85)}
                  label={{ value: 'Flood Warning (85%)', fill: '#c04b36', fontSize: 11 }}
                  stroke="#c04b36"
                  strokeDasharray="4 4"
                />

                {/* Soil Silt Deposition (Bottom Layer Area) */}
                <Area
                  type="monotone"
                  dataKey="soilDepositionCm"
                  name="Soil / Silt Deposition (cm)"
                  stroke="#966844"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#soilGrad)"
                  stackId="1"
                />

                {/* Water Level Area (Stacked above soil) */}
                <Area
                  type="monotone"
                  dataKey="waterLevelCm"
                  name="Water Level (cm)"
                  stroke="#2a7b8e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#waterGrad)"
                  stackId="1"
                />

                {/* Rainfall Line as Overlay */}
                <Line
                  type="monotone"
                  dataKey="rainfallMmHr"
                  name="Rainfall (mm/h)"
                  stroke="#3b6e64"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {chartMode === 'hydrograph' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={historyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8eee9" />
                <XAxis dataKey="timeLabel" stroke="#7a8c86" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="rain" orientation="right" stroke="#3b6e64" unit=" mm/h" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="flow" orientation="left" stroke="#2a7b8e" unit=" L/s" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dce5e0',
                    borderRadius: '16px',
                    color: '#2d3a3a',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar
                  yAxisId="rain"
                  dataKey="rainfallMmHr"
                  name="Rainfall Inflow (mm/h)"
                  fill="#3b6e64"
                  opacity={0.7}
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="flow"
                  type="monotone"
                  dataKey="flowRateLps"
                  name="Discharge Flow (Liters/sec)"
                  stroke="#2a7b8e"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {chartMode === 'capacity' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8eee9" />
                <XAxis dataKey="timeLabel" stroke="#7a8c86" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} unit="%" stroke="#7a8c86" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dce5e0',
                    borderRadius: '16px',
                    color: '#2d3a3a',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="soilDepositionPct"
                  name="Silt Blockage %"
                  stackId="1"
                  stroke="#966844"
                  fill="#966844"
                />
                <Area
                  type="monotone"
                  dataKey="waterLevelPct"
                  name="Water Fill %"
                  stackId="1"
                  stroke="#2a7b8e"
                  fill="#2a7b8e"
                />
                <Area
                  type="monotone"
                  dataKey="availableCapacityPct"
                  name="Available Free Headroom %"
                  stackId="1"
                  stroke="#3b7e5c"
                  fill="#3b7e5c"
                  fillOpacity={0.4}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Interpretive Insights Footer */}
        <div className="mt-4 pt-3 border-t border-[#edf2ee] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
            <span className="font-bold text-[#2a7b8e] block mb-1">⏱️ Catchment Lag Time:</span>
            <span className="text-[#4b5d58]">
              Drain flow peaks ~15–20 minutes after heavy rainfall spikes due to urban runoff accumulation.
            </span>
          </div>
          <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
            <span className="font-bold text-[#966844] block mb-1">🚜 Sediment Accumulation:</span>
            <span className="text-[#4b5d58]">
              Silt bed increased from 20cm to {sensor.soilDepositionCm}cm following recent storm runoff events.
            </span>
          </div>
          <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
            <span className="font-bold text-[#c04b36] block mb-1">🚨 Early Warning Trigger:</span>
            <span className="text-[#4b5d58]">
              When water + soil exceed 85%, automatic alerts broadcast to {sensor.neighborCount} neighbors.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
