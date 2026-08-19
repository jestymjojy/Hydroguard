import { DrainageSensor, HistoricalDataPoint, NeighborAlert, CitizenReport } from '../types';

export const INITIAL_SENSORS: DrainageSensor[] = [
  {
    id: 'DS-101',
    name: 'North Ridge Hillside Inflow Culvert',
    zone: 'North Catchment - Sector A',
    locationDescription: 'Junction of Ridgeview Rd & Oak Pass (Upstream Headwater)',
    lat: 37.7749,
    lng: -122.4194,
    maxDepthCm: 180,
    currentWaterLevelCm: 42,
    soilDepositionCm: 28,
    flowVelocityMps: 1.4,
    rainfallMmHr: 4.2,
    lastUpdated: 'Just now',
    batteryPct: 94,
    signalRssi: -68,
    status: 'NORMAL',
    drainType: 'Box Culvert',
    catchmentAreaM2: 45000,
    neighborCount: 140,
    downstreamToId: 'DS-102',
    elevationMeters: 85,
    siltRemovalDate: '2 weeks ago',
  },
  {
    id: 'DS-102',
    name: 'Maple Valley Central Storm Drain',
    zone: 'Maple Valley Residential',
    locationDescription: 'Maple Ave & 4th Cross (Major Residential Collector)',
    lat: 37.7680,
    lng: -122.4130,
    maxDepthCm: 200,
    currentWaterLevelCm: 135,
    soilDepositionCm: 55,
    flowVelocityMps: 2.1,
    rainfallMmHr: 18.5,
    lastUpdated: 'Just now',
    batteryPct: 88,
    signalRssi: -72,
    status: 'FLOOD_ALERT',
    drainType: 'Storm Main Pipe',
    catchmentAreaM2: 78000,
    neighborCount: 380,
    downstreamToId: 'DS-104',
    elevationMeters: 52,
    alertMessage: 'Water level + Silt exceeds 95% total capacity! Overflow imminent on Maple St.',
    siltRemovalDate: '3 months ago',
  },
  {
    id: 'DS-103',
    name: 'East Hills Construction Silt Basin',
    zone: 'East Foothills District',
    locationDescription: 'Eastway Blvd near Hillside Development Site',
    lat: 37.7780,
    lng: -122.4050,
    maxDepthCm: 220,
    currentWaterLevelCm: 60,
    soilDepositionCm: 110,
    flowVelocityMps: 0.8,
    rainfallMmHr: 8.0,
    lastUpdated: '1 min ago',
    batteryPct: 91,
    signalRssi: -65,
    status: 'SILT_WARNING',
    drainType: 'Silt Trap Sump',
    catchmentAreaM2: 32000,
    neighborCount: 95,
    downstreamToId: 'DS-104',
    elevationMeters: 68,
    alertMessage: 'Soil deposition at 50% chamber depth. Desiltation crew required.',
    siltRemovalDate: '6 months ago',
  },
  {
    id: 'DS-104',
    name: 'Market Square Lowland Canal Siphon',
    zone: 'Downtown Commercial Basin',
    locationDescription: 'Main Street Underpass & Market St Canal Outfall',
    lat: 37.7610,
    lng: -122.4080,
    maxDepthCm: 260,
    currentWaterLevelCm: 185,
    soilDepositionCm: 62,
    flowVelocityMps: 2.8,
    rainfallMmHr: 22.0,
    lastUpdated: 'Just now',
    batteryPct: 82,
    signalRssi: -79,
    status: 'FLOOD_ALERT',
    drainType: 'Open Canal',
    catchmentAreaM2: 120000,
    neighborCount: 620,
    downstreamToId: 'DS-106',
    elevationMeters: 24,
    alertMessage: 'Flash flood alert active. Lowland underpass water depth rising 12cm/10min.',
    siltRemovalDate: '1 month ago',
  },
  {
    id: 'DS-105',
    name: 'Pine Creek Overflow Retention Sump',
    zone: 'West Wetlands Sanctuary',
    locationDescription: 'Pine Creek Greenway & 12th St Sluice Gate',
    lat: 37.7550,
    lng: -122.4220,
    maxDepthCm: 240,
    currentWaterLevelCm: 90,
    soilDepositionCm: 35,
    flowVelocityMps: 1.2,
    rainfallMmHr: 6.5,
    lastUpdated: '2 min ago',
    batteryPct: 96,
    signalRssi: -61,
    status: 'NORMAL',
    drainType: 'Retention Basin',
    catchmentAreaM2: 64000,
    neighborCount: 210,
    downstreamToId: 'DS-106',
    elevationMeters: 38,
    siltRemovalDate: '3 weeks ago',
  },
  {
    id: 'DS-106',
    name: 'Harbor Estuary Tidal Outfall Gate',
    zone: 'Coastal Bay Discharge Outfall',
    locationDescription: 'Tidal Flap Gate #3, South Bay Terminal',
    lat: 37.7500,
    lng: -122.3950,
    maxDepthCm: 300,
    currentWaterLevelCm: 190,
    soilDepositionCm: 45,
    flowVelocityMps: 3.4,
    rainfallMmHr: 16.0,
    lastUpdated: 'Just now',
    batteryPct: 85,
    signalRssi: -70,
    status: 'ELEVATED',
    drainType: 'Box Culvert',
    catchmentAreaM2: 210000,
    neighborCount: 890,
    elevationMeters: 4,
    alertMessage: 'High tide coincidence with upstream storm runoff. Flap gates 80% open.',
    siltRemovalDate: '2 weeks ago',
  },
];

export const INITIAL_ALERTS: NeighborAlert[] = [
  {
    id: 'ALT-8821',
    sensorId: 'DS-102',
    sensorName: 'Maple Valley Central Storm Drain',
    zone: 'Maple Valley Residential',
    severity: 'flood_emergency',
    title: '⚠️ CRITICAL FLOOD ALERT: Maple Ave Underpass',
    message: 'Water level (135cm) and heavy soil deposition (55cm) have consumed 95% of drain capacity. Heavy rain runoff is overflowing to curb level.',
    timestamp: '5 mins ago',
    acknowledged: false,
    affectedHouseholds: 380,
    recommendedAction: 'Move vehicles from ground-level basements and garages. Deploy sandbags on Maple Ave & 4th Cross.',
    broadcastChannels: ['SMS', 'WhatsApp', 'Community App', 'PA Siren'],
    waterLevelCm: 135,
    soilDepositionCm: 55,
  },
  {
    id: 'ALT-8820',
    sensorId: 'DS-104',
    sensorName: 'Market Square Lowland Canal Siphon',
    zone: 'Downtown Commercial Basin',
    severity: 'high',
    title: '🚨 HEAVY RUNOFF & FLOOD WATCH: Market St',
    message: 'Canal water velocity reached 2.8 m/s with 185cm water column. Upstream runoff from Sector A arriving within 15 minutes.',
    timestamp: '12 mins ago',
    acknowledged: false,
    affectedHouseholds: 620,
    recommendedAction: 'Shop owners install flood barriers across thresholds. Avoid pedestrian underpass.',
    broadcastChannels: ['SMS', 'WhatsApp', 'Community App'],
    waterLevelCm: 185,
    soilDepositionCm: 62,
  },
  {
    id: 'ALT-8818',
    sensorId: 'DS-103',
    sensorName: 'East Hills Construction Silt Basin',
    zone: 'East Foothills District',
    severity: 'warning',
    title: '🍂 HEAVY SILT ACCUMULATION WARNING',
    message: 'Silt deposition reached 110cm (50% pipe blockage). Storm runoff capacity reduced by half before upcoming rainfall.',
    timestamp: '45 mins ago',
    acknowledged: true,
    affectedHouseholds: 95,
    recommendedAction: 'Municipal vacuum suction desilting truck requested. Construction site warned regarding runoff barriers.',
    broadcastChannels: ['Community App'],
    waterLevelCm: 60,
    soilDepositionCm: 110,
  }
];

export const INITIAL_CITIZEN_REPORTS: CitizenReport[] = [
  {
    id: 'CR-401',
    neighborName: 'Sarah Jenkins (Maple St #42)',
    location: 'Corner of Maple & 4th Ave',
    sensorId: 'DS-102',
    issueType: 'Grate Blocked by Silt/Trash',
    description: 'Storm inlet grate is covered in mud runoff and leaf debris from the construction site uphill. Water pooling on driveway.',
    timestamp: '15 mins ago',
    status: 'Verified by Sensor',
    estimatedPuddleDepthCm: 12,
    upvotes: 8,
  },
  {
    id: 'CR-402',
    neighborName: 'David Chen (Market Square Deli)',
    location: 'Market St Underpass Walkway',
    sensorId: 'DS-104',
    issueType: 'Rapid Water Surge',
    description: 'Canal water is swirling rapidly right at the edge of the pedestrian ramp. Needs sandbags pronto.',
    timestamp: '28 mins ago',
    status: 'Crew Dispatched',
    estimatedPuddleDepthCm: 25,
    upvotes: 14,
  },
  {
    id: 'CR-403',
    neighborName: 'Elena Rostova (Ridgeview Dr)',
    location: 'North Ridge Hillside Inflow',
    sensorId: 'DS-101',
    issueType: 'Muddy Silt Accumulation',
    description: 'Hillside runoff carrying lots of yellow clay sediment into the culvert entrance.',
    timestamp: '1 hour ago',
    status: 'Cleared',
    estimatedPuddleDepthCm: 5,
    upvotes: 3,
  }
];

export function generateSensorHistoricalData(sensor: DrainageSensor, timeframe: '6h' | '24h' | '7d' | '30d'): HistoricalDataPoint[] {
  const points: HistoricalDataPoint[] = [];
  const baseWater = sensor.currentWaterLevelCm;
  const baseSoil = sensor.soilDepositionCm;
  const maxDepth = sensor.maxDepthCm;

  let count = 24;
  let intervalLabel = (i: number) => `${24 - i}h ago`;

  if (timeframe === '6h') {
    count = 18;
    intervalLabel = (i: number) => `${Math.floor((18 - i) * 20)}m ago`;
  } else if (timeframe === '24h') {
    count = 24;
    intervalLabel = (i: number) => `${24 - i}:00`;
  } else if (timeframe === '7d') {
    count = 14;
    intervalLabel = (i: number) => `Day ${Math.floor((14 - i) / 2) + 1}`;
  } else if (timeframe === '30d') {
    count = 15;
    intervalLabel = (i: number) => `T-${30 - i * 2}d`;
  }

  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    
    // Simulate realistic storm surge curve
    const stormPeak = Math.sin(progress * Math.PI) * 0.8 + 0.2;
    const rain = Math.max(0, Math.round(stormPeak * sensor.rainfallMmHr * 1.5 + (Math.sin(i * 1.7) * 2)));
    
    // Silt increases gradually over time or spikes during heavy rain
    const soilNoise = Math.sin(i * 0.5) * 3;
    const soil = Math.min(maxDepth * 0.6, Math.max(10, Math.round(baseSoil * (0.8 + progress * 0.2) + soilNoise)));
    
    // Water level rises with rain
    const waterFluctuation = (rain / 25) * (maxDepth * 0.55);
    const water = Math.min(maxDepth - soil + 5, Math.max(12, Math.round(baseWater * 0.4 + waterFluctuation + Math.sin(i * 2) * 5)));

    const waterPct = Math.min(100, Math.round((water / maxDepth) * 100));
    const soilPct = Math.min(100, Math.round((soil / maxDepth) * 100));
    const availableCapacity = Math.max(0, 100 - waterPct - soilPct);

    points.push({
      timestamp: new Date(Date.now() - (count - i) * 3600000).toISOString(),
      timeLabel: intervalLabel(i),
      waterLevelCm: water,
      soilDepositionCm: soil,
      waterLevelPct: waterPct,
      soilDepositionPct: soilPct,
      rainfallMmHr: rain,
      flowRateLps: Math.round(water * 4.2 * (rain > 5 ? 1.8 : 1.0)),
      availableCapacityPct: availableCapacity,
      alertThresholdCm: Math.round(maxDepth * 0.85),
    });
  }

  // Ensure last point matches current sensor values
  if (points.length > 0) {
    const last = points[points.length - 1];
    last.timeLabel = 'Now';
    last.waterLevelCm = sensor.currentWaterLevelCm;
    last.soilDepositionCm = sensor.soilDepositionCm;
    last.rainfallMmHr = sensor.rainfallMmHr;
    last.waterLevelPct = Math.round((sensor.currentWaterLevelCm / maxDepth) * 100);
    last.soilDepositionPct = Math.round((sensor.soilDepositionCm / maxDepth) * 100);
    last.availableCapacityPct = Math.max(0, 100 - last.waterLevelPct - last.soilDepositionPct);
  }

  return points;
}
