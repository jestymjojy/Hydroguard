import React from 'react';
import {
  Waves,
  Radio,
  MapPin,
  TrendingUp,
  Bell,
  Cpu,
  HelpCircle,
  Volume2,
  VolumeX,
  AlertTriangle,
  Send,
  CloudRain,
} from 'lucide-react';
import { DrainageSensor } from '../types';

interface NavigationHeaderProps {
  activeTab: 'map' | 'history' | 'alerts' | 'receiver';
  onTabChange: (tab: 'map' | 'history' | 'alerts' | 'receiver') => void;
  sensors: DrainageSensor[];
  unacknowledgedAlertsCount: number;
  onOpenGuide: () => void;
  onOpenQuickBroadcast: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  activeTab,
  onTabChange,
  sensors,
  unacknowledgedAlertsCount,
  onOpenGuide,
  onOpenQuickBroadcast,
  soundEnabled,
  onToggleSound,
}) => {
  // Calculate regional threat
  const criticalSensors = sensors.filter(
    (s) => s.status === 'FLOOD_ALERT' || s.status === 'CRITICAL_OVERFLOW'
  );
  const warningSensors = sensors.filter((s) => s.status === 'SILT_WARNING' || s.status === 'ELEVATED');

  const overallThreatLevel =
    criticalSensors.length > 0 ? 'CRITICAL' : warningSensors.length > 0 ? 'WATCH' : 'NORMAL';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e2e8e4] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#3b6e64] to-[#254e46] text-white shadow-md shadow-[#3b6e64]/20 border border-[#4a7c74]/30">
              <Waves className="w-5 h-5 animate-pulse" />
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#3b7e5c] border-2 border-white flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-[#2d3a3a] flex items-center gap-1.5">
                  HydroGuard <span className="text-[#3b6e64] font-mono font-bold text-xs sm:text-sm bg-[#eef5f2] px-1.5 py-0.5 rounded border border-[#d6e5de]">IoT</span>
                </h1>
                {/* Overall Threat Badge */}
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                    overallThreatLevel === 'CRITICAL'
                      ? 'bg-[#fdf0ed] text-[#b83a24] border border-[#f5c7be] animate-pulse'
                      : overallThreatLevel === 'WATCH'
                      ? 'bg-[#fdf6ec] text-[#a0681e] border border-[#fae2c0]'
                      : 'bg-[#edf7f1] text-[#2d6849] border border-[#c4ebd3]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      overallThreatLevel === 'CRITICAL'
                        ? 'bg-[#c04b36]'
                        : overallThreatLevel === 'WATCH'
                        ? 'bg-[#b8772a]'
                        : 'bg-[#3b7e5c]'
                    }`}
                  />
                  {overallThreatLevel === 'CRITICAL'
                    ? 'Flood Alert Active'
                    : overallThreatLevel === 'WATCH'
                    ? 'Runoff Watch'
                    : 'System Safe'}
                </span>
              </div>
              <p className="text-[11px] text-[#5f706b] hidden sm:block">
                Regional Drainage Sensor Receiver • Soil Silt & Water Depth Telemetry
              </p>
            </div>
          </div>

          {/* Quick Header Utility Actions */}
          <div className="flex items-center gap-2">
            {/* Quick Broadcast Button */}
            <button
              id="header-quick-broadcast-btn"
              onClick={onOpenQuickBroadcast}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c04b36] hover:bg-[#ab3e2b] text-white text-xs font-bold shadow-sm shadow-[#c04b36]/20 transition cursor-pointer"
              title="Broadcast alert to neighborhood residents"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dispatch Neighbor Alert</span>
            </button>

            {/* Beginner Guide Button */}
            <button
              id="header-guide-btn"
              onClick={onOpenGuide}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#3d524d] border border-[#d8e2dc] text-xs font-semibold transition cursor-pointer"
              title="Learn how drainage and soil deposition sensors work"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#b8772a]" />
              <span className="hidden md:inline">Beginner Guide</span>
            </button>

            {/* Sound Mute/Unmute */}
            <button
              id="header-sound-toggle-btn"
              onClick={onToggleSound}
              className={`p-2 rounded-xl border text-xs transition cursor-pointer ${
                soundEnabled
                  ? 'bg-[#edf7f1] border-[#c4ebd3] text-[#2d6849]'
                  : 'bg-[#f4f7f5] border-[#d8e2dc] text-[#6b7c77] hover:text-[#2d3a3a]'
              }`}
              title={soundEnabled ? 'Alarm Sound: Enabled' : 'Alarm Sound: Muted'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex space-x-1 sm:space-x-2 py-2 overflow-x-auto scrollbar-none border-t border-[#edf2ee]">
          <button
            id="nav-tab-map"
            onClick={() => onTabChange('map')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'map'
                ? 'bg-[#3b6e64] text-white shadow-sm'
                : 'text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#eef4f1]'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Regional Catchment Map
          </button>

          <button
            id="nav-tab-history"
            onClick={() => onTabChange('history')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#3b6e64] text-white shadow-sm'
                : 'text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#eef4f1]'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Historical Hydrographs & Silt
          </button>

          <button
            id="nav-tab-alerts"
            onClick={() => onTabChange('alerts')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer relative ${
              activeTab === 'alerts'
                ? 'bg-[#c04b36] text-white shadow-sm'
                : 'text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#eef4f1]'
            }`}
          >
            <Bell className="w-4 h-4" />
            Neighbor Alerts & Community
            {unacknowledgedAlertsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white text-[#c04b36] text-[10px] font-black">
                {unacknowledgedAlertsCount}
              </span>
            )}
          </button>

          <button
            id="nav-tab-receiver"
            onClick={() => onTabChange('receiver')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === 'receiver'
                ? 'bg-[#3b6e64] text-white shadow-sm'
                : 'text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#eef4f1]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            IoT Telemetry Receiver & Sim
          </button>
        </div>
      </div>
    </header>
  );
};
