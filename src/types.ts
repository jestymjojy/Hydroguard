export type SensorStatus = 'NORMAL' | 'ELEVATED' | 'SILT_WARNING' | 'FLOOD_ALERT' | 'CRITICAL_OVERFLOW';

export type DrainType = 'Box Culvert' | 'Open Canal' | 'Storm Main Pipe' | 'Retention Basin' | 'Silt Trap Sump';

export interface DrainageSensor {
  id: string;
  name: string;
  zone: string;
  locationDescription: string;
  lat: number;
  lng: number;
  maxDepthCm: number;
  currentWaterLevelCm: number;
  soilDepositionCm: number;
  flowVelocityMps: number;
  rainfallMmHr: number;
  lastUpdated: string;
  batteryPct: number;
  signalRssi: number;
  status: SensorStatus;
  drainType: DrainType;
  catchmentAreaM2: number;
  neighborCount: number;
  alertMessage?: string;
  downstreamToId?: string;
  elevationMeters: number;
  siltRemovalDate?: string;
  isUnderRepair?: boolean;
  scheduledMaintenanceDate?: string;
  maintenanceNotes?: string;
  maintenanceType?: 'Desilting & Vacuum Jetting' | 'Sensor Hardware Recalibration' | 'Conduit Structural Repair' | 'Grate Debris Removal';
  maintenancePriority?: 'Normal' | 'High (Silt Critical)' | 'Emergency';
  assignedCrew?: string;
}

export interface TelemetryPacket {
  id: string;
  timestamp: string;
  sensorId: string;
  sensorName: string;
  rawHex: string;
  waterLevelCm: number;
  soilDepositionCm: number;
  rainfallMmHr: number;
  flowVelocityMps: number;
  temperatureC: number;
  batteryV: number;
  crcValid: boolean;
  status: SensorStatus;
}

export interface HistoricalDataPoint {
  timestamp: string;
  timeLabel: string;
  waterLevelCm: number;
  soilDepositionCm: number;
  waterLevelPct: number;
  soilDepositionPct: number;
  rainfallMmHr: number;
  flowRateLps: number;
  availableCapacityPct: number;
  alertThresholdCm: number;
}

export interface NeighborAlert {
  id: string;
  sensorId: string;
  sensorName: string;
  zone: string;
  severity: 'info' | 'warning' | 'high' | 'flood_emergency';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  affectedHouseholds: number;
  recommendedAction: string;
  broadcastChannels: ('SMS' | 'WhatsApp' | 'Community App' | 'PA Siren')[];
  waterLevelCm: number;
  soilDepositionCm: number;
}

export interface CitizenReport {
  id: string;
  neighborName: string;
  location: string;
  sensorId: string;
  issueType: 'Grate Blocked by Silt/Trash' | 'Pavement Flooding' | 'Rapid Water Surge' | 'Muddy Silt Accumulation' | 'Drain Structural Damage';
  description: string;
  timestamp: string;
  status: 'Submitted' | 'Verified by Sensor' | 'Crew Dispatched' | 'Cleared';
  estimatedPuddleDepthCm?: number;
  upvotes: number;
}

export type WeatherScenario = 'DRY_NORMAL' | 'MODERATE_RAIN' | 'TORRENTIAL_STORM' | 'HEAVY_SILTATION' | 'FLASH_FLOOD_OVERFLOW';

export interface CurrentWeather {
  time: string;
  temperatureC: number;
  temperatureF: number;
  apparentTemperatureC: number;
  apparentTemperatureF: number;
  relativeHumidityPct: number;
  precipitationMm: number;
  rainMm: number;
  weatherCode: number;
  weatherDescription: string;
  weatherIcon: 'sun' | 'cloud-sun' | 'cloud' | 'cloud-fog' | 'cloud-drizzle' | 'cloud-rain' | 'cloud-lightning' | 'snowflake';
  windSpeedKmh: number;
  windDirectionDeg: number;
  surfacePressureHpa: number;
  isDay: boolean;
}

export interface HourlyForecastPoint {
  time: string;
  isoTime: string;
  hourLabel: string;
  dayLabel: string;
  temperatureC: number;
  temperatureF: number;
  precipitationMm: number;
  precipitationProbabilityPct: number;
  weatherCode: number;
  weatherDescription: string;
  weatherIcon: 'sun' | 'cloud-sun' | 'cloud' | 'cloud-fog' | 'cloud-drizzle' | 'cloud-rain' | 'cloud-lightning' | 'snowflake';
  windSpeedKmh: number;
  relativeHumidityPct: number;
  projectedWaterRiseCm: number;
  projectedDrainFillPct: number;
  drainRiskLevel: 'NORMAL' | 'ELEVATED' | 'SILT_WARNING' | 'FLOOD_ALERT';
}

export interface DailyForecastPoint {
  date: string;
  dayName: string;
  formattedDate: string;
  tempMaxC: number;
  tempMinC: number;
  tempMaxF: number;
  tempMinF: number;
  precipitationSumMm: number;
  precipitationProbabilityMaxPct: number;
  weatherCode: number;
  weatherDescription: string;
  weatherIcon: 'sun' | 'cloud-sun' | 'cloud' | 'cloud-fog' | 'cloud-drizzle' | 'cloud-rain' | 'cloud-lightning' | 'snowflake';
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecastPoint[];
  daily: DailyForecastPoint[];
  location: {
    name: string;
    latitude: number;
    longitude: number;
    elevation: number;
    timezone: string;
  };
  lastUpdated: string;
  isLive: boolean;
  source: string;
}

export interface DrainageWeatherImpact {
  availableCapacityCm: number;
  availableCapacityPct: number;
  projectedRainfall24hMm: number;
  projectedWaterRise24hCm: number;
  projectedMaxFillPct: number;
  projectedPeakHour: string;
  projectedPeakRainMmHr: number;
  siltReductionPct: number;
  overflowRiskScore: 'SAFE' | 'LOW' | 'MODERATE' | 'SEVERE_OVERFLOW_RISK';
  summaryMessage: string;
  proactiveRecommendation: string;
}
