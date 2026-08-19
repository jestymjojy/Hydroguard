import React, { useState } from 'react';
import { DrainageSensor, NeighborAlert, CitizenReport } from '../types';
import {
  AlertTriangle,
  Send,
  Radio,
  CheckCircle,
  Bell,
  MessageSquare,
  ShieldAlert,
  Users,
  MapPin,
  Clock,
  PlusCircle,
  Share2,
  PhoneCall,
  Volume2,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface NeighborAlertsPanelProps {
  alerts: NeighborAlert[];
  citizenReports: CitizenReport[];
  sensors: DrainageSensor[];
  onAcknowledgeAlert: (alertId: string) => void;
  onSendCustomBroadcast: (broadcast: Omit<NeighborAlert, 'id' | 'timestamp' | 'acknowledged'>) => void;
  onSubmitCitizenReport: (report: Omit<CitizenReport, 'id' | 'timestamp' | 'status' | 'upvotes'>) => void;
  onUpvoteReport: (reportId: string) => void;
}

export const NeighborAlertsPanel: React.FC<NeighborAlertsPanelProps> = ({
  alerts,
  citizenReports,
  sensors,
  onAcknowledgeAlert,
  onSendCustomBroadcast,
  onSubmitCitizenReport,
  onUpvoteReport,
}) => {
  const [activeTab, setActiveTab] = useState<'alerts' | 'broadcast' | 'citizen_reports' | 'safety_guide'>('alerts');
  const [selectedSensorId, setSelectedSensorId] = useState(sensors[0]?.id || 'DS-102');
  const [customTitle, setCustomTitle] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [customSeverity, setCustomSeverity] = useState<NeighborAlert['severity']>('high');
  const [selectedChannels, setSelectedChannels] = useState<NeighborAlert['broadcastChannels']>(['SMS', 'WhatsApp', 'Community App']);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Citizen Report Form state
  const [reporterName, setReporterName] = useState('');
  const [reportLocation, setReportLocation] = useState('');
  const [reportSensorId, setReportSensorId] = useState(sensors[0]?.id || 'DS-102');
  const [reportIssueType, setReportIssueType] = useState<CitizenReport['issueType']>('Grate Blocked by Silt/Trash');
  const [reportDescription, setReportDescription] = useState('');
  const [reportPuddleDepth, setReportPuddleDepth] = useState<number>(10);
  const [reportSuccess, setReportSuccess] = useState(false);

  const selectedSensor = sensors.find((s) => s.id === selectedSensorId) || sensors[0];

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSensor) return;

    onSendCustomBroadcast({
      sensorId: selectedSensor.id,
      sensorName: selectedSensor.name,
      zone: selectedSensor.zone,
      severity: customSeverity,
      title: customTitle || `⚠️ Flash Flood Warning - ${selectedSensor.zone}`,
      message:
        customMessage ||
        `Water level has reached ${selectedSensor.currentWaterLevelCm}cm with ${selectedSensor.soilDepositionCm}cm silt deposition. Expect roadway flooding near ${selectedSensor.locationDescription}.`,
      affectedHouseholds: selectedSensor.neighborCount,
      recommendedAction: 'Move vehicles to high ground and clear curb storm grates.',
      broadcastChannels: selectedChannels,
      waterLevelCm: selectedSensor.currentWaterLevelCm,
      soilDepositionCm: selectedSensor.soilDepositionCm,
    });

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });

    setBroadcastSuccess(true);
    setTimeout(() => {
      setBroadcastSuccess(false);
      setActiveTab('alerts');
    }, 1800);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reporterName || !reportDescription) return;

    onSubmitCitizenReport({
      neighborName: reporterName,
      location: reportLocation || selectedSensor.locationDescription,
      sensorId: reportSensorId,
      issueType: reportIssueType,
      description: reportDescription,
      estimatedPuddleDepthCm: reportPuddleDepth,
    });

    setReportSuccess(true);
    setReporterName('');
    setReportDescription('');
    setTimeout(() => {
      setReportSuccess(false);
      setActiveTab('citizen_reports');
    }, 1500);
  };

  return (
    <div id="neighbor-alerts-hub" className="space-y-4">
      {/* Navigation and Status Banner */}
      <div className="bg-white border border-[#dce5e0] rounded-3xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#fbf0ee] text-[#c04b36] border border-[#f0d0cb]">
            <Bell className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#2d3a3a]">
              Neighborhood Early Warning & Citizen Hub
            </h3>
            <p className="text-xs text-[#5f706b]">
              Dispatches real-time flood & heavy rain alerts to nearby residents based on telemetry thresholds
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-1 text-xs">
          <button
            id="tab-active-alerts"
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-xl transition font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-[#c04b36] text-white shadow-xs'
                : 'text-[#5f706b] hover:text-[#2d3a3a]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Active Alerts ({alerts.filter((a) => !a.acknowledged).length})
          </button>
          <button
            id="tab-send-broadcast"
            onClick={() => setActiveTab('broadcast')}
            className={`px-3 py-1.5 rounded-xl transition font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'broadcast'
                ? 'bg-[#3b6e64] text-white shadow-xs'
                : 'text-[#5f706b] hover:text-[#2d3a3a]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Dispatch Broadcast
          </button>
          <button
            id="tab-citizen-reports"
            onClick={() => setActiveTab('citizen_reports')}
            className={`px-3 py-1.5 rounded-xl transition font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'citizen_reports'
                ? 'bg-[#3b6e64] text-white shadow-xs'
                : 'text-[#5f706b] hover:text-[#2d3a3a]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Neighbor Reports ({citizenReports.length})
          </button>
          <button
            id="tab-safety-guide"
            onClick={() => setActiveTab('safety_guide')}
            className={`px-3 py-1.5 rounded-xl transition font-semibold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'safety_guide'
                ? 'bg-[#3b6e64] text-white shadow-xs'
                : 'text-[#5f706b] hover:text-[#2d3a3a]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Safety Checklist
          </button>
        </div>
      </div>

      {/* Tab 1: Active Alerts Feed */}
      {activeTab === 'alerts' && (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="bg-white border border-[#dce5e0] rounded-3xl p-8 text-center text-[#5f706b] shadow-sm">
              <CheckCircle className="w-12 h-12 text-[#3b7e5c] mx-auto mb-2 opacity-80" />
              <h4 className="text-[#2d3a3a] font-bold">All Neighborhoods Clear</h4>
              <p className="text-xs text-[#5f706b] mt-1">
                No active flood or high soil deposition warnings currently triggered.
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const isEmergency = alert.severity === 'flood_emergency' || alert.severity === 'high';
              return (
                <div
                  key={alert.id}
                  id={`alert-card-${alert.id}`}
                  className={`bg-white border rounded-3xl p-4 sm:p-5 transition-all shadow-xs ${
                    alert.acknowledged
                      ? 'border-[#dce5e0] opacity-75'
                      : isEmergency
                      ? 'border-[#f0c2bb] bg-gradient-to-r from-[#fdf6f5] via-white to-white ring-1 ring-[#c04b36]/20'
                      : 'border-[#ebdcd0] bg-gradient-to-r from-[#fbf8f5] via-white to-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                          isEmergency
                            ? 'bg-[#c04b36] text-white animate-pulse'
                            : 'bg-[#966844] text-white'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        {alert.severity.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-[#5f706b] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {alert.timestamp}
                      </span>
                      <span className="text-xs text-[#2a7b8e] font-mono bg-[#f4f7f5] px-2 py-0.5 rounded-lg border border-[#d8e2dc]">
                        {alert.sensorId}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#2d3a3a]">
                      <span className="flex items-center gap-1 text-[#5f706b]">
                        <Users className="w-3.5 h-3.5 text-[#3b6e64]" /> Reaching <b className="text-[#2d3a3a]">{alert.affectedHouseholds} homes</b>
                      </span>
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-[#2d3a3a] mb-1.5">{alert.title}</h4>
                  <p className="text-xs sm:text-sm text-[#4b5d58] mb-3 leading-relaxed">
                    {alert.message}
                  </p>

                  {/* Sensor Data Snapshot Pill */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#f8faf9] p-3 rounded-2xl border border-[#e2e8e4] text-xs mb-3">
                    <div>
                      <span className="text-[#5f706b] text-[11px]">Water Depth:</span>
                      <p className="font-bold text-[#2a7b8e] font-mono">{alert.waterLevelCm} cm</p>
                    </div>
                    <div>
                      <span className="text-[#5f706b] text-[11px]">Soil Deposition:</span>
                      <p className="font-bold text-[#966844] font-mono">{alert.soilDepositionCm} cm</p>
                    </div>
                    <div>
                      <span className="text-[#5f706b] text-[11px]">Zone:</span>
                      <p className="font-semibold text-[#2d3a3a] truncate">{alert.zone}</p>
                    </div>
                    <div>
                      <span className="text-[#5f706b] text-[11px]">Channels:</span>
                      <p className="text-[#4b5d58] truncate">{alert.broadcastChannels.join(', ')}</p>
                    </div>
                  </div>

                  {/* Recommended Action */}
                  <div className="bg-[#eef5f2] border border-[#d1e3db] rounded-2xl p-3 text-xs text-[#28483f] mb-3 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#3b6e64] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#233c35]">Neighbor Action Recommended: </span>
                      {alert.recommendedAction}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#edf2ee]">
                    <div className="flex items-center gap-1.5 text-xs text-[#5f706b]">
                      <span>Broadcast status:</span>
                      <span className="text-[#3b7e5c] font-semibold">Delivered to Local Residents</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!alert.acknowledged ? (
                        <button
                          id={`ack-alert-btn-${alert.id}`}
                          onClick={() => onAcknowledgeAlert(alert.id)}
                          className="px-3 py-1.5 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eee9] text-[#2d3a3a] border border-[#d8e2dc] text-xs font-semibold transition cursor-pointer"
                        >
                          Mark Acknowledged
                        </button>
                      ) : (
                        <span className="text-xs text-[#3b7e5c] font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Acknowledged by Coordinator
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Dispatch Broadcast Simulator */}
      {activeTab === 'broadcast' && (
        <div className="bg-white border border-[#dce5e0] rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="max-w-2xl mx-auto">
            <div className="mb-4">
              <h4 className="text-base font-bold text-[#2d3a3a] flex items-center gap-2">
                <Send className="w-4 h-4 text-[#3b6e64]" />
                Trigger Regional Neighbor Flood Broadcast
              </h4>
              <p className="text-xs text-[#5f706b]">
                Compose an immediate safety alert to notify residents in a specific drainage catchment zone.
              </p>
            </div>

            {broadcastSuccess && (
              <div className="bg-[#edf7f1] border border-[#c4ebd3] rounded-2xl p-3 text-[#24583d] text-xs font-semibold mb-4 flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-[#3b7e5c]" />
                Alert successfully broadcast to {selectedSensor.neighborCount} neighboring households!
              </div>
            )}

            <form onSubmit={handleBroadcastSubmit} className="space-y-4 text-xs">
              {/* Select Target Drainage Station */}
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Select Drainage Sensor / Catchment Zone
                </label>
                <select
                  value={selectedSensorId}
                  onChange={(e) => setSelectedSensorId(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-2.5 text-[#2d3a3a] font-semibold text-xs focus:outline-none focus:border-[#3b6e64]"
                >
                  {sensors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} - {s.name} ({s.zone}) — {s.neighborCount} neighbors
                    </option>
                  ))}
                </select>
                <div className="text-[11px] text-[#5f706b] mt-1 flex justify-between">
                  <span>Current Water: <b className="text-[#2a7b8e] font-mono">{selectedSensor.currentWaterLevelCm}cm</b></span>
                  <span>Soil Silt: <b className="text-[#966844] font-mono">{selectedSensor.soilDepositionCm}cm</b></span>
                  <span>Rain: <b className="text-[#3b6e64] font-mono">{selectedSensor.rainfallMmHr}mm/h</b></span>
                </div>
              </div>

              {/* Severity Selector */}
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Alert Severity Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['info', 'warning', 'high', 'flood_emergency'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setCustomSeverity(sev)}
                      className={`py-2 px-2 rounded-2xl text-center font-bold capitalize transition border cursor-pointer ${
                        customSeverity === sev
                          ? sev === 'flood_emergency'
                            ? 'bg-[#c04b36] border-[#a53b28] text-white shadow-xs'
                            : sev === 'high'
                            ? 'bg-[#d18e74] border-[#bc7b63] text-white shadow-xs'
                            : sev === 'warning'
                            ? 'bg-[#966844] border-[#815533] text-white shadow-xs'
                            : 'bg-[#3b6e64] border-[#2f5a52] text-white shadow-xs'
                          : 'bg-[#f4f7f5] border-[#d8e2dc] text-[#5f706b] hover:text-[#2d3a3a]'
                      }`}
                    >
                      {sev.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Alert Title */}
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Alert Headline
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={`e.g. ⚠️ Flash Flood Warning - ${selectedSensor.zone}`}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-2.5 text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64] text-xs"
                />
              </div>

              {/* Alert Message */}
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Detailed Advice & Instructions for Neighbors
                </label>
                <textarea
                  rows={3}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder={`Drainage sensor ${selectedSensor.id} indicates 90% conduit capacity is filled by rising runoff and soil buildup. Residents on ${selectedSensor.locationDescription} should move cars and prepare sandbags.`}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-2.5 text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64] text-xs"
                />
              </div>

              {/* Broadcast Channels */}
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Broadcast Dispatch Channels
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['SMS', 'WhatsApp', 'Community App', 'PA Siren'] as const).map((channel) => {
                    const isChecked = selectedChannels.includes(channel);
                    return (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setSelectedChannels(selectedChannels.filter((c) => c !== channel));
                          } else {
                            setSelectedChannels([...selectedChannels, channel]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                          isChecked
                            ? 'bg-[#eef5f2] border-[#3b6e64] text-[#3b6e64]'
                            : 'bg-[#f4f7f5] border-[#d8e2dc] text-[#5f706b]'
                        }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {channel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="bg-[#f8faf9] border border-[#e2e8e4] rounded-2xl p-3">
                <div className="text-[11px] text-[#5f706b] font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Simulated Mobile Notification Preview</span>
                  <span className="text-[#3b6e64] font-mono">Reaching {selectedSensor.neighborCount} homes</span>
                </div>
                <div className="bg-white border border-[#dce5e0] rounded-xl p-3 text-xs text-[#2d3a3a]">
                  <div className="font-bold text-[#c04b36] mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {customTitle || `⚠️ Flash Flood Warning - ${selectedSensor.zone}`}
                  </div>
                  <p className="text-[#4b5d58]">
                    {customMessage ||
                      `Sensor ${selectedSensor.id} at ${selectedSensor.locationDescription} reached ${selectedSensor.currentWaterLevelCm}cm water level with ${selectedSensor.soilDepositionCm}cm silt deposition. Move vehicles to high ground.`}
                  </p>
                </div>
              </div>

              <button
                id="submit-broadcast-btn"
                type="submit"
                className="w-full py-3 bg-[#c04b36] hover:bg-[#aa3e2c] text-white font-bold rounded-2xl shadow-xs transition text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Radio className="w-4 h-4 animate-pulse" />
                Send Early Warning Broadcast Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 3: Neighbor Citizen Reports */}
      {activeTab === 'citizen_reports' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Submit Report Form (Left 5 Cols) */}
          <div className="md:col-span-5 bg-white border border-[#dce5e0] rounded-3xl p-4 sm:p-5 shadow-sm">
            <h4 className="text-base font-bold text-[#2d3a3a] flex items-center gap-2 mb-1">
              <PlusCircle className="w-4 h-4 text-[#3b6e64]" />
              Report Drain Sighting / Clogged Grate
            </h4>
            <p className="text-xs text-[#5f706b] mb-4">
              Help calibrate sensors by reporting street pooling, mud accumulation, or blocked intake grates.
            </p>

            {reportSuccess && (
              <div className="bg-[#edf7f1] border border-[#c4ebd3] rounded-2xl p-2.5 text-[#24583d] text-xs font-semibold mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#3b7e5c]" />
                Thank you! Your observation was logged and cross-verified with sensor telemetry.
              </div>
            )}

            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">Your Name / Street #</label>
                <input
                  type="text"
                  required
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="e.g. Maria G. (4th Avenue)"
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-2 text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64]"
                />
              </div>

              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">Nearest Sensor / Location</label>
                <select
                  value={reportSensorId}
                  onChange={(e) => setReportSensorId(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-2 text-[#2d3a3a] font-semibold focus:outline-none focus:border-[#3b6e64]"
                >
                  {sensors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">Issue Category</label>
                <select
                  value={reportIssueType}
                  onChange={(e) => setReportIssueType(e.target.value as any)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-2 text-[#2d3a3a] font-semibold focus:outline-none focus:border-[#3b6e64]"
                >
                  <option value="Grate Blocked by Silt/Trash">Grate Blocked by Silt/Trash</option>
                  <option value="Pavement Flooding">Pavement Flooding</option>
                  <option value="Rapid Water Surge">Rapid Water Surge</option>
                  <option value="Muddy Silt Accumulation">Muddy Silt Accumulation</option>
                  <option value="Drain Structural Damage">Drain Structural Damage</option>
                </select>
              </div>

              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">
                  Estimated Puddle / Water Depth ({reportPuddleDepth} cm)
                </label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={reportPuddleDepth}
                  onChange={(e) => setReportPuddleDepth(Number(e.target.value))}
                  className="w-full accent-[#3b6e64]"
                />
                <div className="flex justify-between text-[10px] text-[#5f706b]">
                  <span>0cm (Dry)</span>
                  <span>15cm (Curb high)</span>
                  <span>60cm (Vehicle hazard)</span>
                </div>
              </div>

              <div>
                <label className="block text-[#2d3a3a] font-bold mb-1">Observation Details</label>
                <textarea
                  rows={2}
                  required
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Describe the water behavior, debris, or mud accumulation..."
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-2 text-[#2d3a3a] focus:outline-none focus:border-[#3b6e64]"
                />
              </div>

              <button
                id="submit-citizen-report-btn"
                type="submit"
                className="w-full py-2.5 bg-[#3b6e64] hover:bg-[#2f5a52] text-white font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                Submit Citizen Report
              </button>
            </form>
          </div>

          {/* Citizen Reports Feed (Right 7 Cols) */}
          <div className="md:col-span-7 space-y-3">
            <h4 className="text-base font-bold text-[#2d3a3a] flex items-center justify-between">
              <span>Recent Community Observations</span>
              <span className="text-xs text-[#5f706b] font-normal">{citizenReports.length} reports logged</span>
            </h4>

            {citizenReports.map((report) => (
              <div
                key={report.id}
                className="bg-white border border-[#dce5e0] rounded-3xl p-4 shadow-xs text-xs"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#2d3a3a]">{report.neighborName}</span>
                    <span className="text-[#839791]">•</span>
                    <span className="text-[#5f706b]">{report.timestamp}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      report.status === 'Verified by Sensor'
                        ? 'bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]'
                        : report.status === 'Crew Dispatched'
                        ? 'bg-[#fbf4eb] text-[#966844] border border-[#ebdcd0]'
                        : 'bg-[#edf7f1] text-[#3b7e5c] border border-[#c4ebd3]'
                    }`}
                  >
                    {report.status}
                  </span>
                </div>

                <div className="text-[#87552f] font-semibold mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {report.issueType}
                </div>

                <p className="text-[#4b5d58] mb-2 leading-relaxed">{report.description}</p>

                <div className="flex items-center justify-between pt-2 border-t border-[#edf2ee] text-[11px] text-[#5f706b]">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#7a8c86]" />
                    {report.location} (Station: {report.sensorId})
                  </span>

                  <button
                    onClick={() => onUpvoteReport(report.id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eee9] text-[#2d3a3a] border border-[#d8e2dc] transition cursor-pointer font-semibold"
                  >
                    👍 Helpful ({report.upvotes})
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Neighbor Safety Checklist */}
      {activeTab === 'safety_guide' && (
        <div className="bg-white border border-[#dce5e0] rounded-3xl p-5 sm:p-6 shadow-sm text-xs space-y-4">
          <div className="border-b border-[#edf2ee] pb-3">
            <h4 className="text-base font-bold text-[#2d3a3a] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#3b7e5c]" />
              Community Flood Action & Protection Protocol
            </h4>
            <p className="text-xs text-[#5f706b]">
              Critical safety measures based on drainage telemetry and soil silt warning states
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Silt Clog Stage */}
            <div className="bg-[#fcf8f4] border border-[#ebdcd0] rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[#87552f] font-bold text-sm mb-2">
                <span>1. Silt Warning Stage</span>
              </div>
              <p className="text-[#4b5d58] mb-2">
                Triggered when soil deposition exceeds 35% of conduit volume before rains begin.
              </p>
              <ul className="space-y-1.5 text-[#5f706b]">
                <li>• Inspect roadside intake grates for leaves and construction gravel.</li>
                <li>• Alert municipal vacuum desilting crews before storm arrival.</li>
                <li>• Ensure garden topsoil is contained with silt fences.</li>
              </ul>
            </div>

            {/* Heavy Rain Runoff Stage */}
            <div className="bg-[#fcf6f4] border border-[#ecd6cc] rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[#d18e74] font-bold text-sm mb-2">
                <span>2. Heavy Rain Runoff</span>
              </div>
              <p className="text-[#4b5d58] mb-2">
                Water level rises rapidly above 75% capacity with flow velocity &gt;2.0 m/s.
              </p>
              <ul className="space-y-1.5 text-[#5f706b]">
                <li>• Move cars from underground basements and street dips.</li>
                <li>• Lay sandbags along low driveway thresholds.</li>
                <li>• Keep battery-powered emergency radios & phones charged.</li>
              </ul>
            </div>

            {/* Critical Flash Flood Stage */}
            <div className="bg-[#fdf6f5] border border-[#f0c2bb] rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[#c04b36] font-bold text-sm mb-2">
                <span>3. Flood Emergency</span>
              </div>
              <p className="text-[#4b5d58] mb-2">
                Conduit reaches 95%+ fill with street overflow already occurring.
              </p>
              <ul className="space-y-1.5 text-[#5f706b]">
                <li>• <b>Never drive or walk through flooded roadways</b> (15cm water can sweep a car).</li>
                <li>• Move family and pets to upper floors if near drainage canals.</li>
                <li>• Call regional emergency dispatch (911 / Local Flood Hotline).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
