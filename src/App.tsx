import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DrainageSensor, NeighborAlert, CitizenReport, WeatherScenario, WeatherData } from './types';
import { INITIAL_SENSORS, INITIAL_ALERTS, INITIAL_CITIZEN_REPORTS } from './data/mockSensors';
import { NavigationHeader } from './components/NavigationHeader';
import { RegionalMap } from './components/RegionalMap';
import { DrainageCutawayVisualizer } from './components/DrainageCutawayVisualizer';
import { HistoricalCharts } from './components/HistoricalCharts';
import { NeighborAlertsPanel } from './components/NeighborAlertsPanel';
import { TelemetryReceiverConsole } from './components/TelemetryReceiverConsole';
import { SensorDetailModal } from './components/SensorDetailModal';
import { BeginnerGuideModal } from './components/BeginnerGuideModal';
import { WeatherDashboardWidget } from './components/WeatherDashboardWidget';
import {
  fetchLiveWeatherData,
  generateFallbackWeatherData,
  calculateDrainageWeatherImpact,
} from './services/weatherService';
import {
  AlertTriangle,
  Radio,
  Waves,
  Layers,
  CloudRain,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Users,
  Eye,
  Sliders,
} from 'lucide-react';

export default function App() {
  const [sensors, setSensors] = useState<DrainageSensor[]>(INITIAL_SENSORS);
  const [alerts, setAlerts] = useState<NeighborAlert[]>(INITIAL_ALERTS);
  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>(INITIAL_CITIZEN_REPORTS);
  const [selectedSensorId, setSelectedSensorId] = useState<string>('DS-102');
  const [inspectingSensor, setInspectingSensor] = useState<DrainageSensor | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'history' | 'alerts' | 'receiver'>('map');
  const [activeScenario, setActiveScenario] = useState<WeatherScenario>('MODERATE_RAIN');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);

  const selectedSensor = useMemo(() => {
    return sensors.find((s) => s.id === selectedSensorId) || sensors[0];
  }, [sensors, selectedSensorId]);

  // Weather Data State
  const [weatherData, setWeatherData] = useState<WeatherData>(() =>
    generateFallbackWeatherData(
      selectedSensor.lat,
      selectedSensor.lng,
      'San Francisco Bay Catchment Basin',
      selectedSensor,
      'MODERATE_RAIN'
    )
  );

  // Weather Hydrological Impact Calculation
  const weatherImpact = useMemo(() => {
    return calculateDrainageWeatherImpact(selectedSensor, weatherData);
  }, [selectedSensor, weatherData]);

  // Fetch Weather Function
  const loadWeatherData = useCallback(
    async (lat: number, lng: number, locationName: string) => {
      setIsWeatherLoading(true);
      try {
        const liveData = await fetchLiveWeatherData(lat, lng, locationName, selectedSensor);
        setWeatherData(liveData);
      } catch (err) {
        console.error('Failed to load weather data:', err);
        setWeatherData(
          generateFallbackWeatherData(lat, lng, locationName, selectedSensor, activeScenario)
        );
      } finally {
        setIsWeatherLoading(false);
      }
    },
    [selectedSensor, activeScenario]
  );

  // Fetch initial live weather on mount
  useEffect(() => {
    loadWeatherData(
      selectedSensor.lat,
      selectedSensor.lng,
      'San Francisco Bay Catchment Basin'
    );
  }, []);

  // Web Audio Synthesizer for Alert Chime
  const playAlertSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(587.33, now + 0.15);
      osc.frequency.setValueAtTime(880, now + 0.3);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.55);
    } catch {
      // Audio autoplay policy fallback
    }
  }, [soundEnabled]);

  // Recalculate status of sensors based on depths
  const recalculateSensorStatus = (
    currentWater: number,
    soil: number,
    max: number
  ): DrainageSensor['status'] => {
    const total = currentWater + soil;
    const occupiedPct = (total / max) * 100;
    const soilPct = (soil / max) * 100;

    if (occupiedPct >= 90) return 'FLOOD_ALERT';
    if (soilPct >= 35 && occupiedPct < 75) return 'SILT_WARNING';
    if (occupiedPct >= 75) return 'ELEVATED';
    return 'NORMAL';
  };

  // Weather scenario changer
  const handleApplyScenario = (scenario: WeatherScenario) => {
    setActiveScenario(scenario);
    setSensors((prev) =>
      prev.map((s) => {
        let newWater = s.currentWaterLevelCm;
        let newSoil = s.soilDepositionCm;
        let newRain = s.rainfallMmHr;
        let newFlow = s.flowVelocityMps;

        if (scenario === 'DRY_NORMAL') {
          newWater = Math.max(15, Math.round(s.maxDepthCm * 0.18));
          newRain = 0;
          newFlow = 0.6;
        } else if (scenario === 'MODERATE_RAIN') {
          newWater = Math.round(s.maxDepthCm * 0.45);
          newRain = 12.0;
          newFlow = 1.8;
        } else if (scenario === 'TORRENTIAL_STORM') {
          newWater = Math.round(s.maxDepthCm * 0.72);
          newRain = 28.0;
          newFlow = 3.2;
        } else if (scenario === 'HEAVY_SILTATION') {
          newSoil = Math.min(Math.round(s.maxDepthCm * 0.55), s.soilDepositionCm + 35);
          newWater = Math.round(s.maxDepthCm * 0.35);
          newRain = 8.5;
        } else if (scenario === 'FLASH_FLOOD_OVERFLOW') {
          newWater = Math.round(s.maxDepthCm * 0.82);
          newSoil = Math.max(45, s.soilDepositionCm);
          newRain = 40.0;
          newFlow = 4.2;
        }

        const newStatus = recalculateSensorStatus(newWater, newSoil, s.maxDepthCm);

        return {
          ...s,
          currentWaterLevelCm: newWater,
          soilDepositionCm: newSoil,
          rainfallMmHr: newRain,
          flowVelocityMps: newFlow,
          status: newStatus,
          lastUpdated: 'Just now',
        };
      })
    );

    // Also align weather fallback simulation if offline or scenario switched
    setWeatherData((prev) =>
      generateFallbackWeatherData(
        prev.location.latitude,
        prev.location.longitude,
        prev.location.name,
        selectedSensor,
        scenario
      )
    );

    if (scenario === 'FLASH_FLOOD_OVERFLOW' || scenario === 'TORRENTIAL_STORM') {
      playAlertSound();
    }
  };

  // Manual sensor updater
  const handleUpdateSensorManual = (
    sensorId: string,
    waterLevelCm: number,
    soilDepositionCm: number,
    rainfallMmHr: number
  ) => {
    setSensors((prev) =>
      prev.map((s) => {
        if (s.id !== sensorId) return s;
        const newStatus = recalculateSensorStatus(waterLevelCm, soilDepositionCm, s.maxDepthCm);
        return {
          ...s,
          currentWaterLevelCm: waterLevelCm,
          soilDepositionCm: soilDepositionCm,
          rainfallMmHr: rainfallMmHr,
          status: newStatus,
          lastUpdated: 'Just now',
        };
      })
    );
  };

  // Handle updating sensor from modal or maintenance workflows
  const handleUpdateSensor = (updatedSensor: DrainageSensor) => {
    setSensors((prev) =>
      prev.map((s) => (s.id === updatedSensor.id ? updatedSensor : s))
    );
    if (inspectingSensor && inspectingSensor.id === updatedSensor.id) {
      setInspectingSensor(updatedSensor);
    }
  };

  // Trigger alert from any component
  const handleTriggerAlert = (sensor: DrainageSensor) => {
    const newAlert: NeighborAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      sensorId: sensor.id,
      sensorName: sensor.name,
      zone: sensor.zone,
      severity: sensor.status === 'FLOOD_ALERT' ? 'flood_emergency' : 'high',
      title: `⚠️ FLOOD SURGE ALERT - ${sensor.zone}`,
      message: `Drainage sensor ${sensor.id} at ${sensor.locationDescription} reached ${sensor.currentWaterLevelCm}cm water level with ${sensor.soilDepositionCm}cm silt deposition. Immediate neighborhood caution advised.`,
      timestamp: 'Just now',
      acknowledged: false,
      affectedHouseholds: sensor.neighborCount,
      recommendedAction: 'Place sandbags at garage entrances and avoid lower underpasses.',
      broadcastChannels: ['SMS', 'WhatsApp', 'Community App', 'PA Siren'],
      waterLevelCm: sensor.currentWaterLevelCm,
      soilDepositionCm: sensor.soilDepositionCm,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveTab('alerts');
    playAlertSound();
  };

  // Custom broadcast
  const handleSendCustomBroadcast = (
    broadcast: Omit<NeighborAlert, 'id' | 'timestamp' | 'acknowledged'>
  ) => {
    const newAlert: NeighborAlert = {
      ...broadcast,
      id: `ALT-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
      acknowledged: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);
    playAlertSound();
  };

  // Citizen report submit
  const handleSubmitCitizenReport = (
    report: Omit<CitizenReport, 'id' | 'timestamp' | 'status' | 'upvotes'>
  ) => {
    const newReport: CitizenReport = {
      ...report,
      id: `CR-${Date.now().toString().slice(-3)}`,
      timestamp: 'Just now',
      status: 'Verified by Sensor',
      upvotes: 1,
    };
    setCitizenReports((prev) => [newReport, ...prev]);
  };

  const handleUpvoteReport = (reportId: string) => {
    setCitizenReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, upvotes: r.upvotes + 1 } : r))
    );
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
  };

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#2d3a3a] flex flex-col font-sans selection:bg-[#3b6e64] selection:text-white">
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        sensors={sensors}
        unacknowledgedAlertsCount={unacknowledgedCount}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenQuickBroadcast={() => {
          setActiveTab('alerts');
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Tab 1: Regional Catchment Map & Live Cutaway Split */}
        {activeTab === 'map' && (
          <div className="space-y-5">
            {/* Top Regional Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm flex items-center gap-3.5">
                <div className="p-2.5 rounded-2xl bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <span className="text-[#5f706b] text-[11px] font-semibold">Regional Nodes</span>
                  <p className="font-bold text-[#2d3a3a] text-base">
                    {sensors.length} Active Stations
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm flex items-center gap-3.5">
                <div className="p-2.5 rounded-2xl bg-[#fdf4f2] text-[#c04b36] border border-[#f5d5ce]">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[#5f706b] text-[11px] font-semibold">Active Flood Alerts</span>
                  <p className="font-bold text-[#c04b36] text-base">
                    {sensors.filter((s) => s.status === 'FLOOD_ALERT').length} Hotspots
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm flex items-center gap-3.5">
                <div className="p-2.5 rounded-2xl bg-[#fcf9f5] text-[#966844] border border-[#ecd9c7]">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[#5f706b] text-[11px] font-semibold">Silt Clog Warnings</span>
                  <p className="font-bold text-[#966844] text-base">
                    {sensors.filter((s) => s.status === 'SILT_WARNING').length} Stations
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm flex items-center gap-3.5">
                <div className="p-2.5 rounded-2xl bg-[#eef5f2] text-[#3b7e5c] border border-[#d1e3db]">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[#5f706b] text-[11px] font-semibold">Protected Neighbors</span>
                  <p className="font-bold text-[#3b7e5c] text-base">
                    {sensors.reduce((acc, s) => acc + s.neighborCount, 0)} Homes
                  </p>
                </div>
              </div>
            </div>

            {/* Live Meteorological API & 24/48-Hour Runoff Forecast Hub */}
            <WeatherDashboardWidget
              weather={weatherData}
              selectedSensor={selectedSensor}
              impact={weatherImpact}
              isLoading={isWeatherLoading}
              onRefreshWeather={() =>
                loadWeatherData(
                  weatherData.location.latitude,
                  weatherData.location.longitude,
                  weatherData.location.name
                )
              }
              onLocationChange={(lat, lng, name) => loadWeatherData(lat, lng, name)}
              onSyncSensorLocation={(sensor) =>
                loadWeatherData(sensor.lat, sensor.lng, `${sensor.name} Catchment`)
              }
              tempUnit={tempUnit}
              onToggleTempUnit={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}
            />

            {/* Two-Column Layout: Map (Left 7-8) + Focused Drain Cutaway & Live Station List (Right 4-5) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Map Column */}
              <div className="lg:col-span-8 space-y-4">
                <RegionalMap
                  sensors={sensors}
                  selectedSensorId={selectedSensorId}
                  onSelectSensor={(sensor) => {
                    setSelectedSensorId(sensor.id);
                  }}
                  onTriggerAlert={handleTriggerAlert}
                />
              </div>

              {/* Station Inspector Sidebar Column */}
              <div className="lg:col-span-4 space-y-4">
                {/* 2D Cutaway of the selected drain */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#2d3a3a] uppercase tracking-wider flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-[#3b6e64]" />
                      Live Conduit Cross-Section
                    </span>
                    <button
                      onClick={() => setInspectingSensor(selectedSensor)}
                      className="text-[11px] text-[#3b6e64] hover:text-[#2d524b] font-bold underline cursor-pointer"
                    >
                      Full Details
                    </button>
                  </div>
                  <DrainageCutawayVisualizer sensor={selectedSensor} />
                </div>

                {/* Station Quick Selector Cards */}
                <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2 mb-1">
                    <h4 className="text-xs font-bold text-[#2d3a3a] uppercase tracking-wider">
                      Regional Telemetry Stations
                    </h4>
                    <span className="text-[10px] text-[#5f706b]">Click to focus</span>
                  </div>

                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                    {sensors.map((sensor) => {
                      const isSelected = sensor.id === selectedSensorId;
                      const totalOccupied = sensor.currentWaterLevelCm + sensor.soilDepositionCm;
                      const occupiedPct = Math.min(100, Math.round((totalOccupied / sensor.maxDepthCm) * 100));

                      return (
                        <button
                          key={sensor.id}
                          id={`select-station-${sensor.id}`}
                          onClick={() => setSelectedSensorId(sensor.id)}
                          className={`w-full text-left p-2.5 rounded-2xl border text-xs transition flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#eef5f2] border-[#3b6e64] text-[#2d3a3a] shadow-xs'
                              : 'bg-[#f8faf9] border-[#e2e8e4] text-[#2d3a3a] hover:border-[#3b6e64]/40'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                sensor.status === 'FLOOD_ALERT'
                                  ? 'bg-[#c04b36] animate-pulse'
                                  : sensor.status === 'SILT_WARNING'
                                  ? 'bg-[#c28438]'
                                  : sensor.status === 'ELEVATED'
                                  ? 'bg-[#d18e74]'
                                  : 'bg-[#3b7e5c]'
                              }`}
                            />
                            <div className="truncate">
                              <span className="font-bold text-[#2d3a3a]">{sensor.id}</span> -{' '}
                              <span className="text-[#5f706b]">{sensor.name.substring(0, 18)}...</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono font-bold text-[11px] text-[#2a7b8e]">
                              {occupiedPct}%
                            </span>
                            {sensor.isUnderRepair ? (
                              <span className="text-[9px] px-2 py-0.5 rounded-md font-bold bg-[#fff3e0] text-[#b8772a] border border-[#ffe082]">
                                UNDER REPAIR
                              </span>
                            ) : (
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded-md font-bold ${
                                  sensor.status === 'FLOOD_ALERT'
                                    ? 'bg-[#fdf4f2] text-[#c04b36] border border-[#f5d5ce]'
                                    : sensor.status === 'SILT_WARNING'
                                    ? 'bg-[#fcf9f5] text-[#966844] border border-[#ecd9c7]'
                                    : 'bg-[#f4f7f5] text-[#5f706b] border border-[#d8e2dc]'
                                }`}
                              >
                                {sensor.status.replace('_', ' ')}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Historical Hydrographs & Silt Trends */}
        {activeTab === 'history' && (
          <HistoricalCharts
            sensor={selectedSensor}
            onSensorChange={setSelectedSensorId}
            allSensors={sensors}
          />
        )}

        {/* Tab 3: Neighbor Alerts & Citizen Hub */}
        {activeTab === 'alerts' && (
          <NeighborAlertsPanel
            alerts={alerts}
            citizenReports={citizenReports}
            sensors={sensors}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onSendCustomBroadcast={handleSendCustomBroadcast}
            onSubmitCitizenReport={handleSubmitCitizenReport}
            onUpvoteReport={handleUpvoteReport}
          />
        )}

        {/* Tab 4: IoT Telemetry Receiver & Simulator */}
        {activeTab === 'receiver' && (
          <TelemetryReceiverConsole
            sensors={sensors}
            onApplyScenario={handleApplyScenario}
            onUpdateSensorManual={handleUpdateSensorManual}
            activeScenario={activeScenario}
          />
        )}
      </main>

      {/* Sensor Detailed Inspection Modal */}
      <SensorDetailModal
        sensor={inspectingSensor}
        onClose={() => setInspectingSensor(null)}
        onTriggerAlert={handleTriggerAlert}
        onUpdateSensor={handleUpdateSensor}
        weather={weatherData}
        impact={weatherImpact}
        tempUnit={tempUnit}
      />

      {/* Beginner Educational Guide Modal */}
      <BeginnerGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-[#dce5e0] py-4 px-4 text-center text-xs text-[#5f706b]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            HydroGuard Regional IoT Telemetry Network • Multi-Sensor Drainage & Flood Warning System
          </span>
          <div className="flex items-center gap-3">
            <span className="text-[#7a8c86]">Ultrasonic Soil Radar & Hydrostatic Depth Probing</span>
            <button
              onClick={() => setIsGuideOpen(true)}
              className="text-[#3b6e64] font-bold hover:underline cursor-pointer"
            >
              How it Works
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
