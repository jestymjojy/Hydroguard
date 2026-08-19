import React from 'react';
import { DrainageSensor } from '../types';
import { AlertTriangle, Waves, Layers, ArrowDown, Gauge } from 'lucide-react';

interface DrainageCutawayVisualizerProps {
  sensor: DrainageSensor;
  compact?: boolean;
}

export const DrainageCutawayVisualizer: React.FC<DrainageCutawayVisualizerProps> = ({
  sensor,
  compact = false,
}) => {
  const max = sensor.maxDepthCm;
  const soil = Math.min(max, sensor.soilDepositionCm);
  const water = Math.min(max - soil, sensor.currentWaterLevelCm);
  const totalOccupied = soil + water;
  const freeHeadroom = Math.max(0, max - totalOccupied);

  const soilPct = Math.round((soil / max) * 100);
  const waterPct = Math.round((water / max) * 100);
  const headroomPct = Math.round((freeHeadroom / max) * 100);
  const occupiedPct = Math.min(100, Math.round((totalOccupied / max) * 100));

  const isCritical = occupiedPct >= 90;
  const isWarning = occupiedPct >= 75 && !isCritical;
  const hasHighSilt = soilPct >= 35;

  return (
    <div id={`cutaway-${sensor.id}`} className="bg-white border border-[#dce5e0] rounded-2xl p-4 text-[#2d3a3a] shadow-sm relative overflow-hidden">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-3 border-b border-[#edf2ee] pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
            <Gauge className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2d3a3a]">
              Drain Chamber 2D Cutaway
            </h4>
            <p className="text-[11px] text-[#5f706b]">
              {sensor.drainType} • Total Depth: {max} cm
            </p>
          </div>
        </div>

        {/* Capacity Warning Badge */}
        <div className="flex items-center gap-1.5">
          {isCritical ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#fdf0ed] text-[#b83a24] border border-[#f5c7be] animate-pulse">
              <AlertTriangle className="w-3 h-3 text-[#c04b36]" />
              {occupiedPct}% FULL - OVERFLOW RISK
            </span>
          ) : isWarning ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#fdf6ec] text-[#a0681e] border border-[#fae2c0]">
              <AlertTriangle className="w-3 h-3 text-[#b8772a]" />
              {occupiedPct}% CAPACITY USED
            </span>
          ) : (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#edf7f1] text-[#2d6849] border border-[#c4ebd3]">
              {headroomPct}% FREE HEADROOM
            </span>
          )}
        </div>
      </div>

      {/* Main Diagram Area */}
      <div className="grid grid-cols-12 gap-3 items-center">
        {/* Visual Tank / Culvert Section */}
        <div className="col-span-7 sm:col-span-8">
          <div className="relative w-full h-44 sm:h-52 bg-[#1b2b28] border-4 border-[#334d47] rounded-xl overflow-hidden flex flex-col justify-end shadow-inner">
            
            {/* Top Sensor Probes Representation */}
            <div className="absolute top-0 left-0 right-0 h-5 bg-[#253935] border-b border-[#3b554f] flex items-center justify-around px-2 z-20">
              <div className="flex items-center gap-1 text-[9px] text-[#82c8b8] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#52b788] animate-ping" />
                Ultrasonic Probe
              </div>
              <div className="text-[9px] text-[#e0a96d] font-mono">
                Acoustic Silt Radar
              </div>
              <div className="text-[9px] text-[#76c7c0] font-mono">
                Flow Probe
              </div>
            </div>

            {/* Depth Grid Lines */}
            <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-1 pt-6 text-[9px] text-[#718b84] font-mono">
              <div className="flex justify-between border-b border-dashed border-[#3e5650]/60 pb-0.5">
                <span>{max}cm (Top Rim)</span>
                <span>0% Full</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-[#3e5650]/40 pb-0.5">
                <span>{Math.round(max * 0.75)}cm</span>
                <span>25% Headroom</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-[#3e5650]/40 pb-0.5">
                <span>{Math.round(max * 0.5)}cm</span>
                <span>50% Mid</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-[#3e5650]/40 pb-0.5">
                <span>{Math.round(max * 0.25)}cm</span>
                <span>75% Capacity</span>
              </div>
              <div className="flex justify-between text-[#93ada6]">
                <span>0cm (Conduit Bed)</span>
                <span>100% Full</span>
              </div>
            </div>

            {/* Empty Air Headroom Layer */}
            <div
              style={{ height: `${headroomPct}%` }}
              className="relative w-full bg-transparent flex items-center justify-center transition-all duration-700"
            >
              {headroomPct > 12 && (
                <div className="z-20 bg-[#253935]/90 px-2 py-0.5 rounded text-[10px] text-[#dcebe6] font-medium border border-[#3e5650]">
                  Air Clearance: {freeHeadroom} cm ({headroomPct}%)
                </div>
              )}
            </div>

            {/* Water Column Layer (Animated) */}
            <div
              style={{ height: `${waterPct}%` }}
              className={`relative w-full transition-all duration-700 flex items-center justify-center ${
                isCritical
                  ? 'bg-gradient-to-t from-[#8b3120] via-[#2a7b8e] to-[#4ea3b6]'
                  : 'bg-gradient-to-t from-[#1b5868] via-[#2a7b8e] to-[#50a8bc]'
              }`}
            >
              {/* Dynamic Water Waves Top Border */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#98dce8] via-white/80 to-[#98dce8] opacity-75 animate-pulse" />
              
              {/* Water Label */}
              <div className="z-20 bg-[#163e48]/90 px-2 py-0.5 rounded text-[10px] text-[#cbf0f8] font-semibold border border-[#3d8c9e] flex items-center gap-1 shadow">
                <Waves className="w-3 h-3 text-[#7fd8eb] animate-spin" />
                Water: {water} cm ({waterPct}%)
              </div>

              {/* Rain/Flow Particle effect */}
              {sensor.flowVelocityMps > 1.0 && (
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px] animate-pulse" />
              )}
            </div>

            {/* Soil / Silt Deposition Bed Layer (Bottom) */}
            <div
              style={{ height: `${soilPct}%` }}
              className="relative w-full bg-gradient-to-t from-[#382414] via-[#543921] to-[#75502f] transition-all duration-700 border-t-2 border-[#a67448] flex items-center justify-center shadow-inner"
            >
              {/* Sediment Texture */}
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#c68e5a_1px,transparent_1px)] [background-size:6px_6px]" />
              
              {/* Soil Label */}
              <div className="z-20 bg-[#3a2717]/90 px-2 py-0.5 rounded text-[10px] text-[#fed7aa] font-semibold border border-[#94653a] flex items-center gap-1 shadow">
                <Layers className="w-3 h-3 text-[#fbb068]" />
                Soil/Silt: {soil} cm ({soilPct}%)
              </div>
            </div>

          </div>
        </div>

        {/* Breakdown Metrics Panel */}
        <div className="col-span-5 sm:col-span-4 flex flex-col gap-2">
          {/* Water Column Card */}
          <div className="bg-[#f2f8fa] border border-[#d1e6ec] rounded-xl p-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#245864]">
              <span className="flex items-center gap-1 font-semibold">
                <Waves className="w-3 h-3 text-[#2a7b8e]" /> Water Level
              </span>
              <span className="font-bold font-mono">{water} cm</span>
            </div>
            <div className="w-full bg-[#d6e8ee] h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className="bg-[#2a7b8e] h-full rounded-full transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-[#557882] mt-1">
              <span>{waterPct}% depth</span>
              <span>Flow: {sensor.flowVelocityMps} m/s</span>
            </div>
          </div>

          {/* Soil Silt Card */}
          <div className={`border rounded-xl p-2.5 ${
            hasHighSilt ? 'border-[#e4c4aa] bg-[#fbf5ee]' : 'border-[#ebdcd0] bg-[#f8f2eb]'
          }`}>
            <div className="flex items-center justify-between text-[11px] text-[#6e4a2d]">
              <span className="flex items-center gap-1 font-semibold">
                <Layers className="w-3 h-3 text-[#99653a]" /> Soil Deposition
              </span>
              <span className="font-bold font-mono">{soil} cm</span>
            </div>
            <div className="w-full bg-[#e3d1c1] h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className="bg-[#99653a] h-full rounded-full transition-all duration-500"
                style={{ width: `${soilPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-[#7d5f47] mt-1">
              <span>{soilPct}% sediment</span>
              <span className={hasHighSilt ? 'text-[#b84e2a] font-bold' : 'text-[#6e4a2d]'}>
                {hasHighSilt ? 'Clog Hazard' : 'Stable'}
              </span>
            </div>
          </div>

          {/* Effective Drainage Capacity */}
          <div className="bg-[#f4f7f5] border border-[#d6e2dc] rounded-xl p-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#334641]">
              <span className="font-semibold">Remaining Buffer</span>
              <span className={`font-bold font-mono ${
                headroomPct < 15 ? 'text-[#b83a24]' : headroomPct < 30 ? 'text-[#a0681e]' : 'text-[#2d6849]'
              }`}>
                {freeHeadroom} cm
              </span>
            </div>
            <div className="w-full bg-[#dce7e1] h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  headroomPct < 15 ? 'bg-[#c04b36]' : headroomPct < 30 ? 'bg-[#b8772a]' : 'bg-[#3b7e5c]'
                }`}
                style={{ width: `${headroomPct}%` }}
              />
            </div>
            <div className="text-[9px] text-[#60756e] mt-1 flex items-center justify-between">
              <span>{headroomPct}% capacity left</span>
              <span>Rain: {sensor.rainfallMmHr} mm/h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Beginner Note */}
      {!compact && (
        <div className="mt-3 bg-[#edf5f2] border border-[#d2e4dc] rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-[#2f4841]">
          <div className="p-1 rounded-lg bg-white text-[#3b6e64] shadow-xs shrink-0 mt-0.5">
            <ArrowDown className="w-3 h-3" />
          </div>
          <div>
            <span className="font-bold text-[#233833]">Why Soil Deposition Matters:</span> Even when rainfall is moderate, the {soil} cm layer of soil/mud at the conduit base permanently robs {soilPct}% of the drain’s flood buffer. When heavy rains hit, water overflows {soilPct}% faster into neighboring streets.
          </div>
        </div>
      )}
    </div>
  );
};
