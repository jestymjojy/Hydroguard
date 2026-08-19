import React, { useState } from 'react';
import {
  WeatherData,
  DrainageSensor,
  DrainageWeatherImpact,
  HourlyForecastPoint,
  DailyForecastPoint,
} from '../types';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Snowflake,
  Wind,
  Droplets,
  Gauge,
  Thermometer,
  RotateCw,
  MapPin,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Clock,
  Sparkles,
  Layers,
  Waves,
  ArrowUpRight,
  Calendar,
  Compass,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  CartesianGrid,
  Area,
} from 'recharts';
import { PRESET_CATCHMENT_LOCATIONS } from '../services/weatherService';

interface WeatherDashboardWidgetProps {
  weather: WeatherData;
  selectedSensor: DrainageSensor;
  impact: DrainageWeatherImpact;
  isLoading: boolean;
  onRefreshWeather: () => void;
  onLocationChange: (lat: number, lng: number, name: string) => void;
  onSyncSensorLocation: (sensor: DrainageSensor) => void;
  tempUnit: 'C' | 'F';
  onToggleTempUnit: () => void;
}

export const WeatherIconComponent: React.FC<{
  icon: string;
  className?: string;
}> = ({ icon, className = 'w-5 h-5' }) => {
  switch (icon) {
    case 'sun':
      return <Sun className={`${className} text-[#b8772a]`} />;
    case 'cloud-sun':
      return <CloudSun className={`${className} text-[#966844]`} />;
    case 'cloud-fog':
      return <CloudFog className={`${className} text-[#5f706b]`} />;
    case 'cloud-drizzle':
      return <CloudDrizzle className={`${className} text-[#3b6e64]`} />;
    case 'cloud-rain':
      return <CloudRain className={`${className} text-[#2a7b8e]`} />;
    case 'cloud-lightning':
      return <CloudLightning className={`${className} text-[#c04b36]`} />;
    case 'snowflake':
      return <Snowflake className={`${className} text-[#2a7b8e]`} />;
    case 'cloud':
    default:
      return <Cloud className={`${className} text-[#5f706b]`} />;
  }
};

export const WeatherDashboardWidget: React.FC<WeatherDashboardWidgetProps> = ({
  weather,
  selectedSensor,
  impact,
  isLoading,
  onRefreshWeather,
  onLocationChange,
  onSyncSensorLocation,
  tempUnit,
  onToggleTempUnit,
}) => {
  const [forecastHorizon, setForecastHorizon] = useState<'24h' | '48h' | 'daily'>('24h');
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const curr = weather.current;
  const currentTemp = tempUnit === 'C' ? `${curr.temperatureC}°C` : `${curr.temperatureF}°F`;
  const feelsLikeTemp =
    tempUnit === 'C' ? `${curr.apparentTemperatureC}°C` : `${curr.apparentTemperatureF}°F`;

  const chartData = (forecastHorizon === '24h' ? weather.hourly.slice(0, 24) : weather.hourly.slice(0, 48)).map(
    (h) => ({
      time: h.hourLabel,
      fullTime: h.time,
      temp: tempUnit === 'C' ? h.temperatureC : h.temperatureF,
      rain: h.precipitationMm,
      prob: h.precipitationProbabilityPct,
      drainFill: h.projectedDrainFillPct,
      waterRise: h.projectedWaterRiseCm,
      risk: h.drainRiskLevel,
    })
  );

  return (
    <div
      id="weather-drainage-hub"
      className="bg-white border border-[#dce5e0] rounded-3xl p-5 sm:p-6 shadow-sm space-y-6"
    >
      {/* Header: Weather API Status, Location Selector, and Live Sync */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ee] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#eef5f2] text-[#3b6e64] border border-[#d1e3db]">
            <CloudRain className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-[#2d3a3a]">
                Catchment Weather & Forecast Integration
              </h3>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border font-mono ${
                  weather.isLive
                    ? 'bg-[#eef7f2] text-[#2d6849] border-[#c4ebd3]'
                    : 'bg-[#fcf9f5] text-[#966844] border-[#ecd9c7]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    weather.isLive ? 'bg-[#3b7e5c] animate-pulse' : 'bg-[#966844]'
                  }`}
                />
                {weather.isLive ? 'Open-Meteo Live API' : 'Telemetry Atmospheric Model'}
              </span>
            </div>
            <p className="text-xs text-[#5f706b] flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#3b6e64]" />
              <span className="font-semibold text-[#2d3a3a]">{weather.location.name}</span>
              <span className="text-[#7a8c86]">
                ({weather.location.latitude.toFixed(2)}°, {weather.location.longitude.toFixed(2)}°)
              </span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Location Switcher Button */}
          <div className="relative">
            <button
              id="weather-location-select-btn"
              onClick={() => setShowLocationPicker(!showLocationPicker)}
              className="px-3 py-1.5 rounded-xl bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#3d524d] border border-[#d8e2dc] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#3b6e64]" />
              <span>Change Catchment</span>
            </button>

            {/* Location Dropdown Modal */}
            {showLocationPicker && (
              <div className="absolute right-0 top-10 z-30 w-72 bg-white border border-[#dce5e0] rounded-2xl shadow-xl p-3 space-y-2 text-xs">
                <div className="flex justify-between items-center border-b border-[#edf2ee] pb-1.5 mb-1 font-bold text-[#2d3a3a]">
                  <span>Select Weather Basin</span>
                  <button
                    onClick={() => setShowLocationPicker(false)}
                    className="text-[#7a8c86] hover:text-[#2d3a3a]"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      onSyncSensorLocation(selectedSensor);
                      setShowLocationPicker(false);
                    }}
                    className="w-full text-left p-2 rounded-xl bg-[#eef5f2] border border-[#d1e3db] hover:bg-[#e2ede8] text-[#2d3a3a] font-bold transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-1.5">
                      <Waves className="w-3.5 h-3.5 text-[#3b6e64]" />
                      <span>Sync to {selectedSensor.id} ({selectedSensor.name.slice(0, 14)}...)</span>
                    </div>
                    <span className="text-[10px] text-[#3b6e64]">Sensor Node</span>
                  </button>

                  <div className="pt-1 pb-0.5 text-[10px] font-bold text-[#7a8c86] uppercase tracking-wider">
                    Preset Regional Basins
                  </div>

                  {PRESET_CATCHMENT_LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => {
                        onLocationChange(loc.lat, loc.lng, loc.name);
                        setShowLocationPicker(false);
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-[#f4f7f5] border border-transparent hover:border-[#d8e2dc] text-[#2d3a3a] transition"
                    >
                      <div className="font-semibold text-xs">{loc.name}</div>
                      <div className="text-[10px] text-[#7a8c86]">{loc.region}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Unit Toggle °C / °F */}
          <button
            id="toggle-temp-unit-btn"
            onClick={onToggleTempUnit}
            className="px-2.5 py-1.5 rounded-xl bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#2d3a3a] border border-[#d8e2dc] text-xs font-bold font-mono transition cursor-pointer"
            title="Toggle Celsius / Fahrenheit"
          >
            °{tempUnit}
          </button>

          {/* Manual Refresh Button */}
          <button
            id="refresh-weather-btn"
            onClick={onRefreshWeather}
            disabled={isLoading}
            className="p-2 rounded-xl bg-[#f4f7f5] hover:bg-[#e9eee9] text-[#3b6e64] border border-[#d8e2dc] transition cursor-pointer disabled:opacity-50"
            title="Refresh latest Open-Meteo forecast"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Grid: Current Conditions & Meteorological Parameters (Left) + Drainage Context Impact (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Current Weather Hero Card (5 Cols) */}
        <div className="lg:col-span-5 bg-[#f8faf9] border border-[#e2e8e4] rounded-3xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5f706b] uppercase tracking-wider">
                Current Atmospheric State
              </span>
              <span className="text-[11px] text-[#7a8c86] font-mono">
                Updated {weather.lastUpdated}
              </span>
            </div>

            {/* Big Temperature & Condition Banner */}
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#d8e2dc] shadow-xs">
                  <WeatherIconComponent icon={curr.weatherIcon} className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-black text-[#2d3a3a] font-mono tracking-tight">
                    {currentTemp}
                  </div>
                  <div className="text-xs font-bold text-[#3b6e64] flex items-center gap-1.5">
                    <span>{curr.weatherDescription}</span>
                    <span className="text-[11px] text-[#7a8c86] font-normal font-sans">
                      (Feels {feelsLikeTemp})
                    </span>
                  </div>
                </div>
              </div>

              {/* Real-time Precipitation Pill */}
              <div className="text-right">
                <div className="text-[11px] font-semibold text-[#5f706b]">Rain Inflow</div>
                <div className="text-lg font-black text-[#2a7b8e] font-mono">
                  {curr.precipitationMm} <span className="text-xs font-normal">mm/h</span>
                </div>
              </div>
            </div>
          </div>

          {/* Meteorological Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#edf2ee] text-xs">
            <div className="bg-white p-2.5 rounded-2xl border border-[#e2e8e4]">
              <div className="text-[10px] text-[#5f706b] flex items-center gap-1 mb-0.5">
                <Droplets className="w-3 h-3 text-[#2a7b8e]" /> Humidity
              </div>
              <div className="font-bold text-[#2d3a3a] font-mono">
                {curr.relativeHumidityPct}%
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-2xl border border-[#e2e8e4]">
              <div className="text-[10px] text-[#5f706b] flex items-center gap-1 mb-0.5">
                <Wind className="w-3 h-3 text-[#3b6e64]" /> Wind
              </div>
              <div className="font-bold text-[#2d3a3a] font-mono">
                {curr.windSpeedKmh} <span className="text-[10px] font-normal">km/h</span>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-2xl border border-[#e2e8e4]">
              <div className="text-[10px] text-[#5f706b] flex items-center gap-1 mb-0.5">
                <Gauge className="w-3 h-3 text-[#966844]" /> Pressure
              </div>
              <div className="font-bold text-[#2d3a3a] font-mono">
                {curr.surfacePressureHpa} <span className="text-[10px] font-normal">hPa</span>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-2xl border border-[#e2e8e4]">
              <div className="text-[10px] text-[#5f706b] flex items-center gap-1 mb-0.5">
                <Compass className="w-3 h-3 text-[#5f706b]" /> Direction
              </div>
              <div className="font-bold text-[#2d3a3a] font-mono">
                {curr.windDirectionDeg}° WSW
              </div>
            </div>
          </div>
        </div>

        {/* Drainage Hydrological Impact Correlation (7 Cols) */}
        <div
          className={`lg:col-span-7 rounded-3xl p-5 border flex flex-col justify-between space-y-4 ${
            impact.overflowRiskScore === 'SEVERE_OVERFLOW_RISK'
              ? 'bg-[#fdf4f2] border-[#f5d5ce]'
              : impact.overflowRiskScore === 'MODERATE'
              ? 'bg-[#fcf9f5] border-[#ecd9c7]'
              : 'bg-[#f4f7f5] border-[#d8e2dc]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2d3a3a] flex items-center gap-1.5">
                  <Waves className="w-4 h-4 text-[#2a7b8e]" />
                  Weather-to-Drainage Hydrological Context
                </span>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                  impact.overflowRiskScore === 'SEVERE_OVERFLOW_RISK'
                    ? 'bg-[#fdf0ed] text-[#b83a24] border-[#f5c7be] animate-pulse'
                    : impact.overflowRiskScore === 'MODERATE'
                    ? 'bg-[#fdf6ec] text-[#a0681e] border-[#fae2c0]'
                    : 'bg-[#edf7f1] text-[#2d6849] border-[#c4ebd3]'
                }`}
              >
                {impact.overflowRiskScore === 'SEVERE_OVERFLOW_RISK'
                  ? 'High Flood Danger'
                  : impact.overflowRiskScore === 'MODERATE'
                  ? 'Runoff Watch'
                  : 'Safe Capacity Buffer'}
              </span>
            </div>

            {/* Focused Sensor Header */}
            <div className="text-xs text-[#5f706b] mb-3">
              Correlating with <span className="font-bold text-[#2d3a3a]">{selectedSensor.name}</span> ({selectedSensor.id}) • Max Pipe Depth: {selectedSensor.maxDepthCm}cm
            </div>

            {/* Comparative Stacked Drainage Headroom Bar */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#dce5e0] space-y-2">
              <div className="flex justify-between text-xs font-semibold text-[#2d3a3a]">
                <span>Projected 24h Capacity Load</span>
                <span className="font-mono font-bold">
                  {impact.projectedMaxFillPct}% Projected Fill
                </span>
              </div>

              {/* Visual Multi-Layer Fill Bar */}
              <div className="w-full bg-[#e8eee9] h-3.5 rounded-full overflow-hidden flex relative">
                {/* Silt Layer */}
                <div
                  className="bg-[#966844] h-full"
                  style={{
                    width: `${Math.min(100, (selectedSensor.soilDepositionCm / selectedSensor.maxDepthCm) * 100)}%`,
                  }}
                  title={`Soil Silt Bed: ${selectedSensor.soilDepositionCm}cm`}
                />
                {/* Current Water Depth */}
                <div
                  className="bg-[#2a7b8e] h-full"
                  style={{
                    width: `${Math.min(100, (selectedSensor.currentWaterLevelCm / selectedSensor.maxDepthCm) * 100)}%`,
                  }}
                  title={`Current Water Depth: ${selectedSensor.currentWaterLevelCm}cm`}
                />
                {/* Projected Inflow Surge */}
                <div
                  className="bg-[#3b6e64] h-full opacity-80 animate-pulse"
                  style={{
                    width: `${Math.min(100, (impact.projectedWaterRise24hCm / selectedSensor.maxDepthCm) * 100)}%`,
                  }}
                  title={`Projected Storm Rise: +${impact.projectedWaterRise24hCm}cm`}
                />
              </div>

              {/* Legend for the Bar */}
              <div className="flex flex-wrap items-center justify-between text-[10px] text-[#5f706b] pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-[#966844]" /> Silt: {selectedSensor.soilDepositionCm}cm ({impact.siltReductionPct}%)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-[#2a7b8e]" /> Water: {selectedSensor.currentWaterLevelCm}cm
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-[#3b6e64]" /> Storm Rise: +{impact.projectedWaterRise24hCm}cm
                </span>
                <span className="font-bold text-[#2d3a3a]">
                  Safety Margin: {impact.availableCapacityCm}cm
                </span>
              </div>
            </div>
          </div>

          {/* Diagnostic & Action Summary */}
          <div className="space-y-2">
            <p className="text-xs text-[#2d3a3a] leading-relaxed font-medium">
              {impact.summaryMessage}
            </p>
            <div className="p-2.5 rounded-xl bg-white/80 border border-[#d8e2dc] text-[11px] text-[#3b6e64] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#3b6e64] shrink-0 mt-0.5" />
              <span>
                <b>Action Advisory:</b> {impact.proactiveRecommendation}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Short-Term Forecast Section: 24h & 48h Hourly Inflow Curves and 3-Day Outlook */}
      <div className="space-y-4 pt-2">
        {/* Forecast Horizon Tabs */}
        <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#3b6e64]" />
            <h4 className="text-sm font-bold text-[#2d3a3a]">
              Short-Term Runoff & Precipitation Inflow Forecast
            </h4>
          </div>

          <div className="flex items-center gap-1 bg-[#f4f7f5] p-1 rounded-xl border border-[#d8e2dc]">
            <button
              id="forecast-tab-24h"
              onClick={() => setForecastHorizon('24h')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                forecastHorizon === '24h'
                  ? 'bg-white text-[#2d3a3a] shadow-xs'
                  : 'text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              24 Hours (Hourly)
            </button>
            <button
              id="forecast-tab-48h"
              onClick={() => setForecastHorizon('48h')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                forecastHorizon === '48h'
                  ? 'bg-white text-[#2d3a3a] shadow-xs'
                  : 'text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              48 Hours (Extended)
            </button>
            <button
              id="forecast-tab-daily"
              onClick={() => setForecastHorizon('daily')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                forecastHorizon === 'daily'
                  ? 'bg-white text-[#2d3a3a] shadow-xs'
                  : 'text-[#5f706b] hover:text-[#2d3a3a]'
              }`}
            >
              3-Day Daily Outlook
            </button>
          </div>
        </div>

        {/* View 1: 24h or 48h Hourly Chart & Scrollable Card Stream */}
        {forecastHorizon !== 'daily' && (
          <div className="space-y-4">
            {/* Interactive Runoff & Precipitation Graph */}
            <div className="bg-[#f8faf9] border border-[#e2e8e4] rounded-3xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-[#2d3a3a] flex items-center gap-1.5">
                  <span>Forecasted Rainfall Intensity (mm/h) vs. Projected Conduit Fill (%)</span>
                </span>
                <span className="text-[11px] text-[#5f706b]">
                  Peak Rain: <b className="text-[#2a7b8e] font-mono">{impact.projectedPeakRainMmHr} mm/h</b> at {impact.projectedPeakHour}
                </span>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e4" />
                    <XAxis
                      dataKey="time"
                      stroke="#7a8c86"
                      fontSize={10}
                      tickLine={false}
                      interval={forecastHorizon === '24h' ? 2 : 4}
                    />
                    <YAxis
                      yAxisId="rainAxis"
                      orientation="left"
                      stroke="#2a7b8e"
                      fontSize={10}
                      tickFormatter={(val) => `${val}mm`}
                    />
                    <YAxis
                      yAxisId="fillAxis"
                      orientation="right"
                      domain={[0, 120]}
                      stroke="#966844"
                      fontSize={10}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white border border-[#dce5e0] p-3 rounded-2xl shadow-xl text-xs space-y-1 font-sans">
                              <div className="font-bold text-[#2d3a3a] border-b border-[#edf2ee] pb-1">
                                {data.fullTime}
                              </div>
                              <div className="text-[#2a7b8e] font-semibold">
                                Rainfall: <b className="font-mono">{data.rain} mm/h</b> (Prob: {data.prob}%)
                              </div>
                              <div className="text-[#966844] font-semibold">
                                Conduit Total Fill: <b className="font-mono">{data.drainFill}%</b>
                              </div>
                              <div className="text-[#3b6e64]">
                                Water Column Rise: <b className="font-mono">+{data.waterRise} cm</b>
                              </div>
                              <div className="text-[#5f706b]">
                                Temperature: <b className="font-mono">{data.temp}°{tempUnit}</b>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                      formatter={(value) => (
                        <span className="text-[#5f706b] font-medium">{value}</span>
                      )}
                    />
                    <ReferenceLine
                      yAxisId="fillAxis"
                      y={100}
                      label={{ value: '100% Overflow Rim', fill: '#c04b36', fontSize: 10, position: 'insideTopRight' }}
                      stroke="#c04b36"
                      strokeDasharray="4 4"
                    />
                    <Bar
                      yAxisId="rainAxis"
                      dataKey="rain"
                      name="Rain Inflow (mm/h)"
                      fill="#2a7b8e"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="fillAxis"
                      type="monotone"
                      dataKey="drainFill"
                      name="Projected Pipe Fill (%)"
                      stroke="#966844"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Scrollable Hourly Cards Timeline */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#5f706b] uppercase tracking-wider">
                Hourly Timeline & Threat Status
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
                {(forecastHorizon === '24h' ? weather.hourly.slice(0, 24) : weather.hourly.slice(0, 48)).map(
                  (h, idx) => (
                    <div
                      key={idx}
                      className={`shrink-0 w-28 p-3 rounded-2xl border text-center transition flex flex-col justify-between space-y-1.5 ${
                        h.drainRiskLevel === 'FLOOD_ALERT'
                          ? 'bg-[#fdf4f2] border-[#f5d5ce]'
                          : h.drainRiskLevel === 'ELEVATED'
                          ? 'bg-[#fcf9f5] border-[#ecd9c7]'
                          : 'bg-[#f8faf9] border-[#e2e8e4]'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-[#5f706b]">
                        {h.time}
                      </div>
                      <div className="flex justify-center py-1">
                        <WeatherIconComponent icon={h.weatherIcon} className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-black text-[#2d3a3a] font-mono">
                        {tempUnit === 'C' ? `${h.temperatureC}°` : `${h.temperatureF}°`}
                      </div>
                      <div className="text-[10px] font-bold text-[#2a7b8e] font-mono">
                        {h.precipitationMm} mm ({h.precipitationProbabilityPct}%)
                      </div>
                      <span
                        className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md ${
                          h.drainRiskLevel === 'FLOOD_ALERT'
                            ? 'bg-[#c04b36] text-white'
                            : h.drainRiskLevel === 'ELEVATED'
                            ? 'bg-[#d18e74] text-white'
                            : 'bg-[#dce5e0] text-[#4b5b56]'
                        }`}
                      >
                        {h.drainRiskLevel.replace('_', ' ')}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* View 2: 3-Day Daily Forecast Cards */}
        {forecastHorizon === 'daily' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {weather.daily.map((day, idx) => (
              <div
                key={idx}
                className="bg-[#f8faf9] border border-[#e2e8e4] rounded-3xl p-4 sm:p-5 flex flex-col justify-between space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2">
                  <div>
                    <span className="text-xs font-bold text-[#2d3a3a] block">
                      {day.dayName}
                    </span>
                    <span className="text-[10px] text-[#7a8c86]">{day.formattedDate}</span>
                  </div>
                  <WeatherIconComponent icon={day.weatherIcon} className="w-6 h-6" />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#5f706b]">{day.weatherDescription}</span>
                  <div className="text-right font-mono text-sm font-bold text-[#2d3a3a]">
                    {tempUnit === 'C' ? `${day.tempMaxC}° / ${day.tempMinC}°` : `${day.tempMaxF}° / ${day.tempMinF}°`}
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-2xl border border-[#e2e8e4] text-xs flex items-center justify-between">
                  <span className="text-[11px] text-[#5f706b]">Total Inflow Sum</span>
                  <span className="font-bold text-[#2a7b8e] font-mono">
                    {day.precipitationSumMm} mm ({day.precipitationProbabilityMaxPct}% prob)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
