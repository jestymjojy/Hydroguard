import React, { useState, useEffect } from 'react';
import { DrainageSensor, WeatherData, DrainageWeatherImpact } from '../types';
import { DrainageCutawayVisualizer } from './DrainageCutawayVisualizer';
import {
  X,
  Radio,
  MapPin,
  Waves,
  Layers,
  CloudRain,
  Users,
  ShieldAlert,
  Calendar,
  Zap,
  Battery,
  Signal,
  ArrowDownRight,
  TrendingUp,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  FileText,
  Sparkles,
} from 'lucide-react';
import { WeatherIconComponent } from './WeatherDashboardWidget';

interface SensorDetailModalProps {
  sensor: DrainageSensor | null;
  onClose: () => void;
  onTriggerAlert: (sensor: DrainageSensor) => void;
  onUpdateSensor?: (sensor: DrainageSensor) => void;
  weather?: WeatherData;
  impact?: DrainageWeatherImpact;
  tempUnit?: 'C' | 'F';
}

export const SensorDetailModal: React.FC<SensorDetailModalProps> = ({
  sensor,
  onClose,
  onTriggerAlert,
  onUpdateSensor,
  weather,
  impact,
  tempUnit = 'C',
}) => {
  if (!sensor) return null;

  // Local state for maintenance tasks
  const [isUnderRepair, setIsUnderRepair] = useState<boolean>(!!sensor.isUnderRepair);
  const [scheduledDate, setScheduledDate] = useState<string>(
    sensor.scheduledMaintenanceDate ||
      new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [maintenanceType, setMaintenanceType] = useState<
    'Desilting & Vacuum Jetting' | 'Sensor Hardware Recalibration' | 'Conduit Structural Repair' | 'Grate Debris Removal'
  >(sensor.maintenanceType || 'Desilting & Vacuum Jetting');
  const [assignedCrew, setAssignedCrew] = useState<string>(
    sensor.assignedCrew || 'Municipal Hydro-Vac Unit 4'
  );
  const [maintenanceNotes, setMaintenanceNotes] = useState<string>(
    sensor.maintenanceNotes ||
      (sensor.soilDepositionCm >= 30
        ? `High silt accumulation (${sensor.soilDepositionCm}cm). High-pressure jetting and vacuum sump extraction required.`
        : 'Routine preventive inspection and telemetry transducer check.')
  );
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Sync state if sensor changes
  useEffect(() => {
    if (sensor) {
      setIsUnderRepair(!!sensor.isUnderRepair);
      setScheduledDate(
        sensor.scheduledMaintenanceDate ||
          new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
      );
      setMaintenanceType(sensor.maintenanceType || 'Desilting & Vacuum Jetting');
      setAssignedCrew(sensor.assignedCrew || 'Municipal Hydro-Vac Unit 4');
      setMaintenanceNotes(
        sensor.maintenanceNotes ||
          (sensor.soilDepositionCm >= 30
            ? `High silt accumulation (${sensor.soilDepositionCm}cm). High-pressure jetting and vacuum sump extraction required.`
            : 'Routine preventive inspection and telemetry transducer check.')
      );
    }
  }, [sensor]);

  const totalOccupied = sensor.currentWaterLevelCm + sensor.soilDepositionCm;
  const occupiedPct = Math.min(100, Math.round((totalOccupied / sensor.maxDepthCm) * 100));
  const isHighSilt = sensor.soilDepositionCm >= 30 || (sensor.soilDepositionCm / sensor.maxDepthCm) >= 0.22;

  // Handle saving maintenance schedule
  const handleSaveMaintenance = () => {
    if (!onUpdateSensor) return;

    const updated: DrainageSensor = {
      ...sensor,
      isUnderRepair,
      scheduledMaintenanceDate: scheduledDate,
      maintenanceType,
      assignedCrew,
      maintenanceNotes,
      status: isUnderRepair
        ? 'SILT_WARNING'
        : sensor.status,
    };

    onUpdateSensor(updated);
    setFeedbackMessage('Maintenance schedule & station status successfully saved.');
    setTimeout(() => setFeedbackMessage(null), 3000);
  };

  // Handle instant toggle of repair state
  const handleToggleUnderRepair = (underRepair: boolean) => {
    setIsUnderRepair(underRepair);
    if (onUpdateSensor) {
      const updated: DrainageSensor = {
        ...sensor,
        isUnderRepair: underRepair,
        scheduledMaintenanceDate: scheduledDate,
        maintenanceType,
        assignedCrew,
        maintenanceNotes,
      };
      onUpdateSensor(updated);
      setFeedbackMessage(
        underRepair
          ? 'Station marked as "Under Repair". Maintenance flagged on network map.'
          : 'Station restored to operational status.'
      );
      setTimeout(() => setFeedbackMessage(null), 3000);
    }
  };

  // Handle immediate simulated completion of cleaning & desilting
  const handleCompleteDesilting = () => {
    if (!onUpdateSensor) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const clearedSoil = Math.min(8, Math.round(sensor.maxDepthCm * 0.05));
    const newOccupied = sensor.currentWaterLevelCm + clearedSoil;
    const newStatus =
      newOccupied / sensor.maxDepthCm > 0.85
        ? 'FLOOD_ALERT'
        : newOccupied / sensor.maxDepthCm > 0.6
        ? 'ELEVATED'
        : 'NORMAL';

    const updated: DrainageSensor = {
      ...sensor,
      soilDepositionCm: clearedSoil,
      siltRemovalDate: `Today (${todayStr})`,
      isUnderRepair: false,
      scheduledMaintenanceDate: undefined,
      status: newStatus,
      maintenanceNotes: `Desilting completed on ${todayStr}. Silt reduced from ${sensor.soilDepositionCm}cm to ${clearedSoil}cm.`,
    };

    setIsUnderRepair(false);
    onUpdateSensor(updated);
    setFeedbackMessage(`Silt cleared to ${clearedSoil}cm! Station recalibrated and operational.`);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  return (
    <div
      id="sensor-detail-modal-backdrop"
      className="fixed inset-0 z-50 bg-[#2d3a3a]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
    >
      <div
        id="sensor-detail-modal"
        className="bg-white border border-[#dce5e0] rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        {/* Header */}
        <div className="bg-[#f8faf9] border-b border-[#edf2ee] p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${
              isUnderRepair
                ? 'bg-[#fef8ed] text-[#b8772a] border-[#fae2be]'
                : 'bg-[#eef5f2] text-[#3b6e64] border-[#d1e3db]'
            }`}>
              {isUnderRepair ? <Wrench className="w-5 h-5 animate-pulse" /> : <Radio className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-[#2d3a3a]">
                  {sensor.name}
                </h3>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-lg bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
                  {sensor.id}
                </span>
                {isUnderRepair && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#fff3e0] text-[#b8772a] border border-[#ffe082] flex items-center gap-1">
                    <Wrench className="w-3 h-3" /> Under Repair
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5f706b] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#7a8c86]" />
                {sensor.locationDescription} • {sensor.zone}
              </p>
            </div>
          </div>

          <button
            id="close-sensor-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#edf2ee] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Feedback Banner */}
          {feedbackMessage && (
            <div className="bg-[#eef8f2] border border-[#bce4cc] text-[#246b45] p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2da65f]" />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {/* Real-time 2D Cutaway Visualizer */}
          <DrainageCutawayVisualizer sensor={sensor} />

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
              <span className="text-[#5f706b] text-[11px] flex items-center gap-1 mb-1 font-semibold">
                <Waves className="w-3.5 h-3.5 text-[#2a7b8e]" /> Water Depth
              </span>
              <div className="text-base font-black text-[#2a7b8e] font-mono">
                {sensor.currentWaterLevelCm} cm
              </div>
              <span className="text-[10px] text-[#5f706b]">
                {Math.round((sensor.currentWaterLevelCm / sensor.maxDepthCm) * 100)}% of pipe height
              </span>
            </div>

            <div className={`p-3 rounded-2xl border ${
              isHighSilt
                ? 'bg-[#fef9f5] border-[#f2d0b6]'
                : 'bg-[#f4f7f5] border-[#d8e2dc]'
            }`}>
              <span className="text-[#5f706b] text-[11px] flex items-center gap-1 mb-1 font-semibold">
                <Layers className="w-3.5 h-3.5 text-[#966844]" /> Soil Deposition
                {isHighSilt && <span className="text-[9px] text-[#b8772a] font-bold">HIGH</span>}
              </span>
              <div className="text-base font-black text-[#966844] font-mono">
                {sensor.soilDepositionCm} cm
              </div>
              <span className="text-[10px] text-[#5f706b]">
                {Math.round((sensor.soilDepositionCm / sensor.maxDepthCm) * 100)}% sediment volume
              </span>
            </div>

            <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
              <span className="text-[#5f706b] text-[11px] flex items-center gap-1 mb-1 font-semibold">
                <CloudRain className="w-3.5 h-3.5 text-[#3b6e64]" /> Rain Rate
              </span>
              <div className="text-base font-black text-[#3b6e64] font-mono">
                {sensor.rainfallMmHr} mm/h
              </div>
              <span className="text-[10px] text-[#5f706b]">
                Catchment: {Math.round(sensor.catchmentAreaM2 / 1000)}k m²
              </span>
            </div>

            <div className="bg-[#f4f7f5] p-3 rounded-2xl border border-[#d8e2dc]">
              <span className="text-[#5f706b] text-[11px] flex items-center gap-1 mb-1 font-semibold">
                <Users className="w-3.5 h-3.5 text-[#3b7e5c]" /> Neighbor Reach
              </span>
              <div className="text-base font-black text-[#3b7e5c] font-mono">
                {sensor.neighborCount} homes
              </div>
              <span className="text-[10px] text-[#5f706b]">
                Within flood risk radius
              </span>
            </div>
          </div>

          {/* Silt Level Warning Banner if high */}
          {isHighSilt && (
            <div className="bg-[#fff8f0] border border-[#fbd8b3] p-3.5 rounded-2xl text-xs text-[#8c501e] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#b8772a] shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-[#8c501e]">
                    High Silt Sedimentation Alert ({sensor.soilDepositionCm} cm)
                  </span>
                  <span className="text-[10px] bg-[#f8e5d2] px-2 py-0.5 rounded-md font-semibold text-[#8c501e]">
                    {Math.round((sensor.soilDepositionCm / sensor.maxDepthCm) * 100)}% Choked
                  </span>
                </div>
                <p className="text-[11px] text-[#9b6235] mt-1 leading-relaxed">
                  Sediment layer has built up to {sensor.soilDepositionCm} cm at the conduit bed, reducing flood headroom and increasing upstream water backup during storm surges. A hydro-vac desilting operation should be scheduled immediately.
                </p>
              </div>
            </div>
          )}

          {/* Maintenance Task & Desilting Hub */}
          <div className="bg-[#fbfcfb] border border-[#dce5e0] rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2.5 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#eef5f2] text-[#3b6e64]">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#2d3a3a]">
                    Maintenance Task & Desilting Operations
                  </h4>
                  <span className="text-[10px] text-[#5f706b]">
                    Manage station repair flags, work orders, and scheduled desilting runs
                  </span>
                </div>
              </div>

              {/* Station Repair Toggle Switch */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#5f706b]">
                  Station Status:
                </span>
                <button
                  type="button"
                  id="toggle-under-repair-btn"
                  onClick={() => handleToggleUnderRepair(!isUnderRepair)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                    isUnderRepair
                      ? 'bg-[#b8772a] text-white shadow-xs'
                      : 'bg-[#f4f7f5] text-[#5f706b] border border-[#d8e2dc] hover:text-[#2d3a3a]'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  {isUnderRepair ? 'Under Repair' : 'Mark as Under Repair'}
                </button>
              </div>
            </div>

            {/* Schedule Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#5f706b] text-[11px] font-semibold mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#3b6e64]" /> Scheduled Cleaning Date
                </label>
                <input
                  type="date"
                  id="maintenance-date-input"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-white border border-[#d8e2dc] rounded-xl px-3 py-2 text-[#2d3a3a] text-xs focus:outline-none focus:border-[#3b6e64]"
                />
                {/* Date shortcuts */}
                <div className="flex items-center gap-1.5 mt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 86400000).toISOString().split('T')[0];
                      setScheduledDate(d);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#5f706b] border border-[#d8e2dc]"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];
                      setScheduledDate(d);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#5f706b] border border-[#d8e2dc]"
                  >
                    In 3 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];
                      setScheduledDate(d);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#5f706b] border border-[#d8e2dc]"
                  >
                    Next Week
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#5f706b] text-[11px] font-semibold mb-1 flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#3b6e64]" /> Maintenance Action Type
                </label>
                <select
                  id="maintenance-type-select"
                  value={maintenanceType}
                  onChange={(e) =>
                    setMaintenanceType(
                      e.target.value as
                        | 'Desilting & Vacuum Jetting'
                        | 'Sensor Hardware Recalibration'
                        | 'Conduit Structural Repair'
                        | 'Grate Debris Removal'
                    )
                  }
                  className="w-full bg-white border border-[#d8e2dc] rounded-xl px-3 py-2 text-[#2d3a3a] text-xs focus:outline-none focus:border-[#3b6e64]"
                >
                  <option value="Desilting & Vacuum Jetting">Desilting & Vacuum Jetting</option>
                  <option value="Grate Debris Removal">Grate Debris Removal</option>
                  <option value="Sensor Hardware Recalibration">Sensor Hardware Recalibration</option>
                  <option value="Conduit Structural Repair">Conduit Structural Repair</option>
                </select>
                <div className="mt-1.5">
                  <input
                    type="text"
                    value={assignedCrew}
                    onChange={(e) => setAssignedCrew(e.target.value)}
                    placeholder="Assigned Public Works Crew / Vehicle"
                    className="w-full bg-white border border-[#d8e2dc] rounded-xl px-2.5 py-1 text-[11px] text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64]"
                  />
                </div>
              </div>
            </div>

            {/* Notes Field */}
            <div>
              <label className="block text-[#5f706b] text-[11px] font-semibold mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-[#3b6e64]" /> Work Order Instructions & Silt Notes
              </label>
              <textarea
                id="maintenance-notes-textarea"
                rows={2}
                value={maintenanceNotes}
                onChange={(e) => setMaintenanceNotes(e.target.value)}
                placeholder="Add special access notes, silt depth confirmation, or crew directives..."
                className="w-full bg-white border border-[#d8e2dc] rounded-xl p-2.5 text-xs text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64]"
              />
            </div>

            {/* Maintenance Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                id="save-maintenance-btn"
                onClick={handleSaveMaintenance}
                className="px-4 py-2 bg-[#3b6e64] hover:bg-[#325d55] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" /> Save Maintenance Schedule
              </button>

              <button
                type="button"
                id="complete-desilting-btn"
                onClick={handleCompleteDesilting}
                className="px-3.5 py-2 bg-[#eef8f2] hover:bg-[#e2f3e8] text-[#2b724b] border border-[#bce4cc] rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title="Simulates vacuum desilting completion, resetting silt level to nominal"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2da65f]" /> Complete Cleaning & Reset Silt
              </button>
            </div>
          </div>

          {/* Node Hardware Telemetry & Health */}
          <div className="bg-[#f8faf9] p-3.5 rounded-2xl border border-[#e2e8e4] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-[#3b7e5c]" />
              <div>
                <span className="text-[#5f706b] text-[10px]">Battery Level</span>
                <p className="font-bold text-[#2d3a3a]">{sensor.batteryPct}% (Solar + LiFePO4)</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Signal className="w-4 h-4 text-[#2a7b8e]" />
              <div>
                <span className="text-[#5f706b] text-[10px]">Signal RSSI</span>
                <p className="font-bold text-[#2d3a3a]">{sensor.signalRssi} dBm (Excellent)</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#966844]" />
              <div>
                <span className="text-[#5f706b] text-[10px]">Last Desilting</span>
                <p className="font-bold text-[#2d3a3a]">{sensor.siltRemovalDate || '1 month ago'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownRight className="w-4 h-4 text-[#3b6e64]" />
              <div>
                <span className="text-[#5f706b] text-[10px]">Elevation / Flow</span>
                <p className="font-bold text-[#2d3a3a]">
                  {sensor.elevationMeters}m MSL • {sensor.flowVelocityMps} m/s
                </p>
              </div>
            </div>
          </div>

          {/* Meteorological & Hydrological Inflow Context */}
          {weather && impact && (
            <div className="bg-[#f8faf9] p-4 rounded-2xl border border-[#e2e8e4] space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2">
                <span className="font-bold text-[#2d3a3a] flex items-center gap-1.5">
                  <WeatherIconComponent icon={weather.current.weatherIcon} className="w-4 h-4" />
                  Atmospheric & Runoff Forecast Context
                </span>
                <span className="text-[11px] font-mono text-[#3b6e64] font-bold">
                  {tempUnit === 'C' ? `${weather.current.temperatureC}°C` : `${weather.current.temperatureF}°F`} • {weather.current.weatherDescription}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="bg-white p-2.5 rounded-xl border border-[#e2e8e4]">
                  <span className="text-[10px] text-[#5f706b] block">Forecast 24h Rain</span>
                  <span className="font-bold text-[#2a7b8e] font-mono text-sm">
                    {impact.projectedRainfall24hMm} mm
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-[#e2e8e4]">
                  <span className="text-[10px] text-[#5f706b] block">Projected Water Rise</span>
                  <span className="font-bold text-[#3b6e64] font-mono text-sm">
                    +{impact.projectedWaterRise24hCm} cm
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-[#e2e8e4]">
                  <span className="text-[10px] text-[#5f706b] block">Peak Surge Window</span>
                  <span className="font-bold text-[#966844] font-mono text-xs">
                    {impact.projectedPeakHour}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#5f706b] leading-relaxed pt-1">
                <b>Headroom Analysis:</b> {impact.summaryMessage}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-[#f8faf9] border-t border-[#edf2ee] p-4 flex items-center justify-between">
          <span className="text-xs text-[#5f706b]">
            Node status:{' '}
            <b className="text-[#2d3a3a] font-bold">
              {isUnderRepair ? 'UNDER REPAIR' : sensor.status.replace('_', ' ')}
            </b>
            {sensor.scheduledMaintenanceDate && (
              <span className="ml-2 text-[#b8772a] font-semibold">
                (Cleaning scheduled: {sensor.scheduledMaintenanceDate})
              </span>
            )}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eee9] text-[#2d3a3a] border border-[#d8e2dc] font-semibold text-xs transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onTriggerAlert(sensor);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-[#c04b36] hover:bg-[#aa3e2c] text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              Broadcast Alert to {sensor.neighborCount} Neighbors
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
