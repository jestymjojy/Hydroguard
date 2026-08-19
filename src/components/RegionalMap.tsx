import React, { useState } from 'react';
import { DrainageSensor } from '../types';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { LeafletCatchmentMap } from './LeafletCatchmentMap';
import {
  Layers,
  Waves,
  AlertTriangle,
  Radio,
  Eye,
  MapPin,
  Compass,
  Key,
  CheckCircle,
  TrendingUp,
  CloudRain,
  Maximize2,
  Globe,
} from 'lucide-react';

interface RegionalMapProps {
  sensors: DrainageSensor[];
  selectedSensorId: string | null;
  onSelectSensor: (sensor: DrainageSensor) => void;
  onTriggerAlert: (sensor: DrainageSensor) => void;
}

export const RegionalMap: React.FC<RegionalMapProps> = ({
  sensors,
  selectedSensorId,
  onSelectSensor,
  onTriggerAlert,
}) => {
  const [apiKey, setApiKey] = useState<string>(
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [activeLayer, setActiveLayer] = useState<'all' | 'runoff' | 'silt' | 'flooding'>('all');
  const [activeInfoWindowSensor, setActiveInfoWindowSensor] = useState<DrainageSensor | null>(null);
  const [mapType, setMapType] = useState<'street' | 'satellite' | 'topo'>('street');
  const [mapEngine, setMapEngine] = useState<'real' | 'google'>(apiKey ? 'google' : 'real');

  const selectedSensor = sensors.find((s) => s.id === selectedSensorId) || sensors[0];

  // Helper colors
  const getStatusColor = (status: DrainageSensor['status']) => {
    switch (status) {
      case 'FLOOD_ALERT':
      case 'CRITICAL_OVERFLOW':
        return {
          bg: 'bg-[#c04b36]',
          border: 'border-[#ea8a78]',
          text: 'text-[#c04b36]',
          ping: 'bg-[#c04b36]',
          hex: '#c04b36',
        };
      case 'SILT_WARNING':
        return {
          bg: 'bg-[#b8772a]',
          border: 'border-[#f2b979]',
          text: 'text-[#b8772a]',
          ping: 'bg-[#b8772a]',
          hex: '#b8772a',
        };
      case 'ELEVATED':
        return {
          bg: 'bg-[#c4693b]',
          border: 'border-[#f09f7a]',
          text: 'text-[#c4693b]',
          ping: 'bg-[#c4693b]',
          hex: '#c4693b',
        };
      default:
        return {
          bg: 'bg-[#3b7e5c]',
          border: 'border-[#7fd4a6]',
          text: 'text-[#3b7e5c]',
          ping: 'bg-[#3b7e5c]',
          hex: '#3b7e5c',
        };
    }
  };

  const defaultCenter = { lat: 37.766, lng: -122.410 };

  return (
    <div id="regional-map-container" className="bg-white border border-[#dce5e0] rounded-3xl overflow-hidden shadow-sm flex flex-col h-full">
      {/* Map Header & Controls */}
      <div className="bg-[#fbfdfb] border-b border-[#e2e8e4] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
            <Compass className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#2d3a3a] tracking-wide">
                Regional Drainage Catchment Basin Map
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#eef4f1] text-[#3b6e64] border border-[#d3e2dc] font-mono font-semibold">
                {sensors.length} Active GPS Nodes
              </span>
            </div>
            <p className="text-xs text-[#5f706b]">
              Interactive geospatial map displaying runoff pipelines, sedimentation sumps, and flood danger zones
            </p>
          </div>
        </div>

        {/* View & Layer Toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Map Base Layer Selector */}
          <div className="flex items-center bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-1 text-xs text-[#5f706b]">
            <button
              id="maptype-street-btn"
              onClick={() => setMapType('street')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                mapType === 'street' ? 'bg-[#3b6e64] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              Street
            </button>
            <button
              id="maptype-satellite-btn"
              onClick={() => setMapType('satellite')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                mapType === 'satellite' ? 'bg-[#3b6e64] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              Satellite
            </button>
            <button
              id="maptype-topo-btn"
              onClick={() => setMapType('topo')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                mapType === 'topo' ? 'bg-[#3b6e64] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              Topography
            </button>
          </div>

          {/* Layer Filter */}
          <div className="flex items-center bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl p-1 text-xs text-[#5f706b]">
            <button
              id="layer-all-btn"
              onClick={() => setActiveLayer('all')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeLayer === 'all' ? 'bg-[#2d3a3a] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              All Data
            </button>
            <button
              id="layer-runoff-btn"
              onClick={() => setActiveLayer('runoff')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeLayer === 'runoff' ? 'bg-[#2a7b8e] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              <Waves className="w-3 h-3" /> Pipes
            </button>
            <button
              id="layer-silt-btn"
              onClick={() => setActiveLayer('silt')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeLayer === 'silt' ? 'bg-[#966844] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              <Layers className="w-3 h-3" /> Silt Traps
            </button>
            <button
              id="layer-flood-btn"
              onClick={() => setActiveLayer('flooding')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeLayer === 'flooding' ? 'bg-[#c04b36] text-white font-semibold shadow-xs' : 'hover:text-[#2d3a3a]'
              }`}
            >
              <AlertTriangle className="w-3 h-3" /> Alerts
            </button>
          </div>

          {/* Toggle Map Mode / Google Maps Key Config */}
          <button
            id="toggle-map-key-btn"
            onClick={() => setShowKeyInput(!showKeyInput)}
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#3d524d] border border-[#d8e2dc] font-semibold transition cursor-pointer"
            title="Configure Google Maps API Key or Demo Key"
          >
            <Key className="w-3.5 h-3.5 text-[#b8772a]" />
            <span className="hidden sm:inline">{apiKey ? 'Google Maps Mode' : 'Maps API Key'}</span>
          </button>
        </div>
      </div>

      {/* Optional Google Maps API Key Config Drawer */}
      {showKeyInput && (
        <div className="bg-[#fdf8f0] border-b border-[#ebd7be] p-3 text-xs text-[#4a3a2a] flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[#b8772a]" />
            <div>
              <span className="font-bold text-[#352516]">Google Maps Platform Integration:</span>
              <span className="text-[#6d5b4a] ml-1">
                Enter your Google Maps JS API key or free Maps Demo Key to switch to Google Maps SDK rendering.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste Google Maps API Key..."
              className="bg-white border border-[#d8c3ae] rounded-xl px-2.5 py-1 text-[#2d3a3a] text-xs w-full sm:w-64 focus:outline-none focus:border-[#3b6e64]"
            />
            <button
              onClick={() => {
                if (apiKey) setMapEngine('google');
                setShowKeyInput(false);
              }}
              className="px-3 py-1 bg-[#3b6e64] hover:bg-[#325d55] text-white rounded-xl font-semibold shrink-0 cursor-pointer"
            >
              Apply Key
            </button>
            {apiKey && (
              <button
                onClick={() => setMapEngine(mapEngine === 'google' ? 'real' : 'google')}
                className="px-2.5 py-1 bg-white border border-[#d8c3ae] text-[#3b6e64] rounded-xl font-semibold shrink-0 cursor-pointer text-[11px]"
              >
                Switch to {mapEngine === 'google' ? 'Standard Tiles' : 'Google Maps'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Map View Area - Always Visible and Fully Interactive */}
      <div className="relative flex-1 min-h-[460px] w-full bg-[#e8ece9]">
        {mapEngine === 'google' && apiKey ? (
          /* Google Maps Platform Integration with vis.gl */
          <div className="w-full h-full min-h-[460px] relative">
            <APIProvider apiKey={apiKey}>
              <Map
                style={{ width: '100%', height: '100%', minHeight: '460px' }}
                defaultCenter={defaultCenter}
                defaultZoom={13}
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                gestureHandling={'greedy'}
                disableDefaultUI={false}
              >
                {sensors.map((sensor) => {
                  const statusInfo = getStatusColor(sensor.status);
                  const isSelected = sensor.id === selectedSensorId;

                  return (
                    <AdvancedMarker
                      key={sensor.id}
                      position={{ lat: sensor.lat, lng: sensor.lng }}
                      onClick={() => {
                        onSelectSensor(sensor);
                        setActiveInfoWindowSensor(sensor);
                      }}
                    >
                      <div
                        className={`relative cursor-pointer transition-transform duration-300 ${
                          isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
                        }`}
                      >
                        {/* Status Ping */}
                        {(sensor.status === 'FLOOD_ALERT' || sensor.status === 'CRITICAL_OVERFLOW') && (
                          <div
                            className={`absolute -inset-2 rounded-full opacity-60 animate-ping ${statusInfo.ping}`}
                          />
                        )}
                        <div
                          className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-xl ${statusInfo.bg} ${statusInfo.border} text-white font-bold text-xs`}
                        >
                          <Radio className="w-4 h-4" />
                        </div>
                        {/* Mini tag */}
                        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-[#1b2b28]/90 text-[10px] text-white px-1.5 py-0.5 rounded border border-[#3e5650] whitespace-nowrap font-mono">
                          {sensor.id}
                        </div>
                      </div>
                    </AdvancedMarker>
                  );
                })}

                {activeInfoWindowSensor && (
                  <InfoWindow
                    position={{
                      lat: activeInfoWindowSensor.lat,
                      lng: activeInfoWindowSensor.lng,
                    }}
                    onCloseClick={() => setActiveInfoWindowSensor(null)}
                  >
                    <div className="p-1 max-w-xs text-[#2d3a3a]">
                      <div className="flex items-center justify-between border-b border-[#e2e8e4] pb-1 mb-1">
                        <span className="font-bold text-xs">
                          {activeInfoWindowSensor.name}
                        </span>
                        <span className="text-[10px] bg-[#f4f7f5] text-[#3b6e64] px-1 py-0.5 rounded font-mono font-bold">
                          {activeInfoWindowSensor.id}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5f706b] mb-2">
                        {activeInfoWindowSensor.locationDescription}
                      </p>
                      <div className="grid grid-cols-2 gap-1 text-[10px] bg-[#f8faf9] border border-[#e2e8e4] p-1.5 rounded-lg mb-2">
                        <div>
                          Water Level: <b>{activeInfoWindowSensor.currentWaterLevelCm} cm</b>
                        </div>
                        <div>
                          Soil Silt: <b>{activeInfoWindowSensor.soilDepositionCm} cm</b>
                        </div>
                        <div>
                          Capacity Used:{' '}
                          <b>
                            {Math.round(
                              ((activeInfoWindowSensor.currentWaterLevelCm +
                                activeInfoWindowSensor.soilDepositionCm) /
                                activeInfoWindowSensor.maxDepthCm) *
                                100
                            )}
                            %
                          </b>
                        </div>
                        <div>
                          Neighbors: <b>{activeInfoWindowSensor.neighborCount} homes</b>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => onSelectSensor(activeInfoWindowSensor)}
                          className="flex-1 py-1.5 bg-[#3b6e64] hover:bg-[#325d55] text-white rounded-lg text-[11px] font-semibold cursor-pointer"
                        >
                          Inspect Station
                        </button>
                        <button
                          onClick={() => onTriggerAlert(activeInfoWindowSensor)}
                          className="py-1.5 px-2.5 bg-[#c04b36] hover:bg-[#ab3e2b] text-white rounded-lg text-[11px] font-semibold cursor-pointer"
                        >
                          Alert
                        </button>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            </APIProvider>
          </div>
        ) : (
          /* Live Interactive Geographic Slippy Map - Real Streets, Topography & Satellite */
          <div className="w-full h-full min-h-[460px] relative">
            <LeafletCatchmentMap
              sensors={sensors}
              selectedSensorId={selectedSensorId}
              activeLayer={activeLayer}
              mapType={mapType}
              onSelectSensor={onSelectSensor}
              onTriggerAlert={onTriggerAlert}
            />

            {/* Map Legend Overlay (Bottom Left) */}
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md border border-[#dce5e0] rounded-2xl p-2.5 text-[11px] text-[#2d3a3a] shadow-xl max-w-xs z-10 pointer-events-auto">
              <div className="font-bold text-[#1e332f] mb-1.5 flex items-center justify-between">
                <span>Catchment Hydrology Legend</span>
                <span className="text-[9px] text-[#3b6e64] uppercase tracking-wider font-semibold font-mono">
                  {mapType.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3b7e5c]" />
                  <span>Normal Flow</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#b8772a]" />
                  <span>Silt Warning</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#c04b36] animate-pulse" />
                  <span>Flood Alert</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-[#2a7b8e] border-b border-dashed" />
                  <span>Culvert Conduit</span>
                </div>
              </div>
            </div>

            {/* Quick Catchment Inflow Status Banner (Top Left) */}
            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-[#dce5e0] rounded-xl px-3 py-1.5 text-xs text-[#2d3a3a] flex items-center gap-2 z-10 shadow-sm">
              <CloudRain className="w-4 h-4 text-[#2a7b8e] animate-bounce" />
              <span>Catchment Status: <b className="text-[#3b6e64]">Real Geographic Basin</b> (SF Central)</span>
            </div>
          </div>
        )}
      </div>

      {/* Selected Sensor Quick Action Ribbon */}
      <div className="bg-[#fbfdfb] border-t border-[#e2e8e4] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#eef5f2] border border-[#d1e3db] text-[#3b6e64]">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#2d3a3a] text-sm">
                Selected Node: {selectedSensor.name}
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
                {selectedSensor.id}
              </span>
            </div>
            <p className="text-xs text-[#5f706b]">
              {selectedSensor.locationDescription} • Serves {selectedSensor.neighborCount} neighboring households
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="dispatch-alert-btn"
            onClick={() => onTriggerAlert(selectedSensor)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c04b36] hover:bg-[#ab3e2b] text-white font-bold text-xs shadow-sm shadow-[#c04b36]/20 transition-all cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            Dispatch Neighbor Flood Alert
          </button>
        </div>
      </div>
    </div>
  );
};
