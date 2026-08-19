import React, { useState, useEffect } from 'react';
import { DrainageSensor, TelemetryPacket, WeatherScenario } from '../types';
import {
  Radio,
  Sliders,
  Play,
  CloudRain,
  Sun,
  CloudLightning,
  Layers,
  Sparkles,
  CheckCircle,
  Activity,
  Cpu,
  RefreshCw,
  Terminal,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface TelemetryReceiverConsoleProps {
  sensors: DrainageSensor[];
  onApplyScenario: (scenario: WeatherScenario) => void;
  onUpdateSensorManual: (sensorId: string, waterLevelCm: number, soilDepositionCm: number, rainfallMmHr: number) => void;
  activeScenario: WeatherScenario;
}

export const TelemetryReceiverConsole: React.FC<TelemetryReceiverConsoleProps> = ({
  sensors,
  onApplyScenario,
  onUpdateSensorManual,
  activeScenario,
}) => {
  const [selectedStationId, setSelectedStationId] = useState(sensors[0]?.id || 'DS-101');
  const [packets, setPackets] = useState<TelemetryPacket[]>([]);
  const [isLiveReceiving, setIsLiveReceiving] = useState(true);

  const selectedSensor = sensors.find((s) => s.id === selectedStationId) || sensors[0];

  // Sliders for manual test injection
  const [manualWater, setManualWater] = useState(selectedSensor.currentWaterLevelCm);
  const [manualSoil, setManualSoil] = useState(selectedSensor.soilDepositionCm);
  const [manualRain, setManualRain] = useState(selectedSensor.rainfallMmHr);

  // Sync sliders when selected station changes
  useEffect(() => {
    setManualWater(selectedSensor.currentWaterLevelCm);
    setManualSoil(selectedSensor.soilDepositionCm);
    setManualRain(selectedSensor.rainfallMmHr);
  }, [selectedStationId, selectedSensor]);

  // Generate simulated incoming telemetry packet stream
  useEffect(() => {
    if (!isLiveReceiving) return;

    const interval = setInterval(() => {
      const randomSensor = sensors[Math.floor(Math.random() * sensors.length)];
      const rawHex = `0xAA${Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0')}B8${Math.floor(
        Math.random() * 0xff
      ).toString(16).padStart(2, '0')}`;

      const newPacket: TelemetryPacket = {
        id: `PKT-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleTimeString(),
        sensorId: randomSensor.id,
        sensorName: randomSensor.name,
        rawHex,
        waterLevelCm: randomSensor.currentWaterLevelCm + Math.floor(Math.random() * 3 - 1),
        soilDepositionCm: randomSensor.soilDepositionCm,
        rainfallMmHr: randomSensor.rainfallMmHr,
        flowVelocityMps: randomSensor.flowVelocityMps,
        temperatureC: 21.5 + Math.random() * 2,
        batteryV: 3.65 + Math.random() * 0.1,
        crcValid: true,
        status: randomSensor.status,
      };

      setPackets((prev) => [newPacket, ...prev.slice(0, 19)]);
    }, 2800);

    return () => clearInterval(interval);
  }, [sensors, isLiveReceiving]);

  const handleManualInject = () => {
    onUpdateSensorManual(selectedStationId, manualWater, manualSoil, manualRain);
  };

  return (
    <div id="telemetry-receiver-hub" className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-[#dce5e0] rounded-3xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#2d3a3a]">
                IoT Telemetry Receiver & Gateway Monitor
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#eef5f2] text-[#3b7e5c] border border-[#d1e3db] flex items-center gap-1.5 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3b7e5c] animate-ping" />
                LoRaWAN 915MHz Gateway LIVE
              </span>
            </div>
            <p className="text-xs text-[#5f706b]">
              Receives ultrasonic echo distances, hydrostatic pressure depths, and optical silt sensor packets
            </p>
          </div>
        </div>

        {/* Live toggle */}
        <button
          id="toggle-live-receiver-btn"
          onClick={() => setIsLiveReceiving(!isLiveReceiving)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border cursor-pointer ${
            isLiveReceiving
              ? 'bg-[#eef5f2] text-[#3b7e5c] border-[#d1e3db]'
              : 'bg-[#f4f7f5] text-[#5f706b] border-[#d8e2dc]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          {isLiveReceiving ? 'Receiving Packets' : 'Stream Paused'}
        </button>
      </div>

      {/* Weather Scenario Quick Test Presets */}
      <div className="bg-white border border-[#dce5e0] rounded-3xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3.5 border-b border-[#edf2ee] pb-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#966844]" />
            <h4 className="text-sm font-bold text-[#2d3a3a]">
              Instant Weather & Storm Scenario Simulator
            </h4>
          </div>
          <span className="text-xs text-[#5f706b]">
            Simulate regional storms to test sensor thresholds and automated flood alarms
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {/* Preset 1: Dry Day */}
          <button
            id="scenario-dry-btn"
            onClick={() => onApplyScenario('DRY_NORMAL')}
            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
              activeScenario === 'DRY_NORMAL'
                ? 'bg-[#f4f7f5] border-[#3b6e64] text-[#2d3a3a] ring-2 ring-[#3b6e64]/20 shadow-xs'
                : 'bg-[#f8faf9] border-[#dce5e0] text-[#2d3a3a] hover:border-[#3b6e64]/50'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#966844] font-bold text-xs mb-1">
              <Sun className="w-4 h-4 text-[#966844]" />
              <span>1. Dry Sunny Day</span>
            </div>
            <p className="text-[11px] text-[#5f706b]">
              Low water (15–30cm), zero rainfall. Clear drainage headroom.
            </p>
          </button>

          {/* Preset 2: Moderate Rain */}
          <button
            id="scenario-mod-rain-btn"
            onClick={() => onApplyScenario('MODERATE_RAIN')}
            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
              activeScenario === 'MODERATE_RAIN'
                ? 'bg-[#f4f7f5] border-[#3b6e64] text-[#2d3a3a] ring-2 ring-[#3b6e64]/20 shadow-xs'
                : 'bg-[#f8faf9] border-[#dce5e0] text-[#2d3a3a] hover:border-[#3b6e64]/50'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#2a7b8e] font-bold text-xs mb-1">
              <CloudRain className="w-4 h-4 text-[#2a7b8e]" />
              <span>2. Moderate Rain</span>
            </div>
            <p className="text-[11px] text-[#5f706b]">
              Steady rain (8–12mm/h). Water level reaches 50% capacity.
            </p>
          </button>

          {/* Preset 3: Torrential Storm */}
          <button
            id="scenario-storm-btn"
            onClick={() => onApplyScenario('TORRENTIAL_STORM')}
            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
              activeScenario === 'TORRENTIAL_STORM'
                ? 'bg-[#fdf6f4] border-[#d18e74] text-[#2d3a3a] ring-2 ring-[#d18e74]/30 shadow-xs'
                : 'bg-[#f8faf9] border-[#dce5e0] text-[#2d3a3a] hover:border-[#d18e74]/50'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#d18e74] font-bold text-xs mb-1">
              <CloudLightning className="w-4 h-4 text-[#d18e74]" />
              <span>3. Cloudburst Storm</span>
            </div>
            <p className="text-[11px] text-[#5f706b]">
              Violent rainfall (28mm/h). Water surges to 85% with flood alerts.
            </p>
          </button>

          {/* Preset 4: Heavy Siltation */}
          <button
            id="scenario-silt-btn"
            onClick={() => onApplyScenario('HEAVY_SILTATION')}
            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
              activeScenario === 'HEAVY_SILTATION'
                ? 'bg-[#fcf9f5] border-[#966844] text-[#2d3a3a] ring-2 ring-[#966844]/30 shadow-xs'
                : 'bg-[#f8faf9] border-[#dce5e0] text-[#2d3a3a] hover:border-[#966844]/50'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#966844] font-bold text-xs mb-1">
              <Layers className="w-4 h-4 text-[#966844]" />
              <span>4. Silt Clogging</span>
            </div>
            <p className="text-[11px] text-[#5f706b]">
              Soil bed builds to 55%+ of pipe depth. Shrinks flood buffer.
            </p>
          </button>

          {/* Preset 5: Flash Flood */}
          <button
            id="scenario-flood-btn"
            onClick={() => onApplyScenario('FLASH_FLOOD_OVERFLOW')}
            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
              activeScenario === 'FLASH_FLOOD_OVERFLOW'
                ? 'bg-[#fdf4f2] border-[#c04b36] text-[#2d3a3a] ring-2 ring-[#c04b36]/30 shadow-xs'
                : 'bg-[#f8faf9] border-[#dce5e0] text-[#2d3a3a] hover:border-[#c04b36]/50'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#c04b36] font-bold text-xs mb-1">
              <Zap className="w-4 h-4 text-[#c04b36]" />
              <span>5. Flash Flood!</span>
            </div>
            <p className="text-[11px] text-[#5f706b]">
              98% pipe fill with street overflow. Emergency neighbor siren.
            </p>
          </button>
        </div>
      </div>

      {/* Two-Column Grid: Manual Telemetry Injector & Live Packet Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Manual Telemetry Injector (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-[#dce5e0] rounded-3xl p-5 shadow-sm text-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2.5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#3b6e64]" />
              <h4 className="text-sm font-bold text-[#2d3a3a]">Manual Sensor Calibrator & Injector</h4>
            </div>
            <span className="text-[10px] text-[#5f706b]">Test Thresholds</span>
          </div>

          <div>
            <label className="block text-[#2d3a3a] font-bold mb-1">Target Station</label>
            <select
              value={selectedStationId}
              onChange={(e) => setSelectedStationId(e.target.value)}
              className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-2.5 text-[#2d3a3a] font-medium focus:outline-none focus:border-[#3b6e64]"
            >
              {sensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} - {s.name} (Max: {s.maxDepthCm}cm)
                </option>
              ))}
            </select>
          </div>

          {/* Water Level Slider */}
          <div>
            <div className="flex justify-between text-[#2d3a3a] mb-1">
              <span className="font-bold text-[#2a7b8e]">Water Level Depth</span>
              <span className="font-black font-mono">{manualWater} cm</span>
            </div>
            <input
              type="range"
              min="0"
              max={selectedSensor.maxDepthCm}
              value={manualWater}
              onChange={(e) => setManualWater(Number(e.target.value))}
              className="w-full accent-[#2a7b8e]"
            />
            <div className="flex justify-between text-[10px] text-[#7a8c86]">
              <span>0 cm (Dry)</span>
              <span>{Math.round(selectedSensor.maxDepthCm * 0.5)} cm</span>
              <span>{selectedSensor.maxDepthCm} cm (Top Rim)</span>
            </div>
          </div>

          {/* Soil Deposition Slider */}
          <div>
            <div className="flex justify-between text-[#2d3a3a] mb-1">
              <span className="font-bold text-[#966844]">Soil / Silt Deposition</span>
              <span className="font-black font-mono">{manualSoil} cm</span>
            </div>
            <input
              type="range"
              min="0"
              max={Math.round(selectedSensor.maxDepthCm * 0.7)}
              value={manualSoil}
              onChange={(e) => setManualSoil(Number(e.target.value))}
              className="w-full accent-[#966844]"
            />
            <div className="flex justify-between text-[10px] text-[#7a8c86]">
              <span>0 cm (Clean)</span>
              <span>30 cm (Moderate)</span>
              <span>{Math.round(selectedSensor.maxDepthCm * 0.7)} cm (Severe Silt)</span>
            </div>
          </div>

          {/* Rainfall Slider */}
          <div>
            <div className="flex justify-between text-[#2d3a3a] mb-1">
              <span className="font-bold text-[#3b6e64]">Rainfall Inflow Intensity</span>
              <span className="font-black font-mono">{manualRain} mm/h</span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              value={manualRain}
              onChange={(e) => setManualRain(Number(e.target.value))}
              className="w-full accent-[#3b6e64]"
            />
            <div className="flex justify-between text-[10px] text-[#7a8c86]">
              <span>0 mm/h</span>
              <span>15 mm/h (Heavy)</span>
              <span>45 mm/h (Cloudburst)</span>
            </div>
          </div>

          {/* Resulting Capacity Fill Calculation */}
          <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
            <div className="flex justify-between text-[11px] mb-1.5">
              <span className="text-[#5f706b] font-semibold">Projected Fill:</span>
              <span className="font-bold font-mono text-[#2d3a3a]">
                {manualWater + manualSoil} / {selectedSensor.maxDepthCm} cm ({Math.round(((manualWater + manualSoil) / selectedSensor.maxDepthCm) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-[#d8e2dc] h-2.5 rounded-full overflow-hidden flex">
              <div
                className="bg-[#966844] h-full"
                style={{ width: `${(manualSoil / selectedSensor.maxDepthCm) * 100}%` }}
              />
              <div
                className="bg-[#2a7b8e] h-full"
                style={{ width: `${(manualWater / selectedSensor.maxDepthCm) * 100}%` }}
              />
            </div>
          </div>

          <button
            id="inject-telemetry-btn"
            onClick={handleManualInject}
            className="w-full py-2.5 bg-[#3b6e64] hover:bg-[#325d54] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Inject Telemetry to {selectedStationId}
          </button>
        </div>

        {/* Live Packet Terminal Buffer (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-[#dce5e0] rounded-3xl p-5 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2.5 mb-2.5">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#3b6e64]" />
              <h4 className="text-sm font-bold text-[#2d3a3a]">Decoded Gateway Radio Packet Stream</h4>
            </div>
            <span className="text-[10px] text-[#5f706b] font-mono">
              Auto-Decoding Telemetry
            </span>
          </div>

          <div className="flex-1 bg-[#f8faf9] border border-[#dce5e0] rounded-2xl p-3 font-mono text-[11px] overflow-y-auto max-h-[340px] space-y-2">
            {packets.length === 0 ? (
              <div className="text-[#7a8c86] text-center py-10">
                Waiting for incoming radio packets...
              </div>
            ) : (
              packets.map((pkt) => (
                <div
                  key={pkt.id}
                  className="bg-white border border-[#d8e2dc] rounded-xl p-2.5 hover:border-[#3b6e64]/50 transition"
                >
                  <div className="flex items-center justify-between text-[10px] text-[#5f706b] border-b border-[#edf2ee] pb-1 mb-1">
                    <span className="text-[#3b7e5c] font-bold">[{pkt.timestamp}]</span>
                    <span className="text-[#2a7b8e] font-semibold">{pkt.sensorId}</span>
                    <span className="text-[#7a8c86]">RAW: {pkt.rawHex}</span>
                    <span className="text-[#3b7e5c] font-bold">CRC: OK</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-[#2d3a3a] text-[10px]">
                    <div>
                      Water: <b className="text-[#2a7b8e]">{pkt.waterLevelCm}cm</b>
                    </div>
                    <div>
                      Silt Bed: <b className="text-[#966844]">{pkt.soilDepositionCm}cm</b>
                    </div>
                    <div>
                      Rain: <b className="text-[#3b6e64]">{pkt.rainfallMmHr}mm/h</b>
                    </div>
                    <div>
                      Flow: <b className="text-[#2d3a3a]">{pkt.flowVelocityMps}m/s</b>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
