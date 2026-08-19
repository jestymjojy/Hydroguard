import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DrainageSensor } from '../types';

interface LeafletCatchmentMapProps {
  sensors: DrainageSensor[];
  selectedSensorId: string | null;
  activeLayer: 'all' | 'runoff' | 'silt' | 'flooding';
  mapType: 'street' | 'satellite' | 'topo';
  onSelectSensor: (sensor: DrainageSensor) => void;
  onTriggerAlert: (sensor: DrainageSensor) => void;
}

export const LeafletCatchmentMap: React.FC<LeafletCatchmentMapProps> = ({
  sensors,
  selectedSensorId,
  activeLayer,
  mapType,
  onSelectSensor,
  onTriggerAlert,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const networkLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [37.766, -122.41],
        zoom: 13,
        zoomControl: false,
        attributionControl: true,
      });

      // Add Zoom Control to top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      // Create Layer Groups
      const networkGroup = L.layerGroup().addTo(map);
      const markersGroup = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      networkLayerRef.current = networkGroup;
      markersLayerRef.current = markersGroup;

      // Force size invalidation so tiles load immediately in flex/grid container
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
      setTimeout(() => {
        map.invalidateSize();
      }, 500);
    }

    // Resize observer to handle dynamic window and sidebar resizes
    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Base Tile Layer based on mapType
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    let maxZoom = 19;

    if (mapType === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
      maxZoom = 18;
    } else if (mapType === 'topo') {
      url = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
      attribution = 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>';
      maxZoom = 17;
    } else {
      // CartoDB Voyager or OpenStreetMap
      url = 'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png';
      attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
      maxZoom = 19;
    }

    const tileLayer = L.tileLayer(url, {
      attribution,
      maxZoom,
      subdomains: 'abc',
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    map.invalidateSize();
  }, [mapType]);

  // Update Flow Polylines & Catchment Drainage Vectors
  useEffect(() => {
    const map = mapInstanceRef.current;
    const networkGroup = networkLayerRef.current;
    if (!map || !networkGroup) return;

    networkGroup.clearLayers();

    if (activeLayer === 'all' || activeLayer === 'runoff' || activeLayer === 'flooding') {
      // Find downstream connections
      sensors.forEach((source) => {
        if (source.downstreamToId) {
          const target = sensors.find((s) => s.id === source.downstreamToId);
          if (target) {
            const isAlert =
              source.status === 'FLOOD_ALERT' ||
              source.status === 'CRITICAL_OVERFLOW' ||
              target.status === 'FLOOD_ALERT';

            const polylineColor = isAlert ? '#c04b36' : '#2a7b8e';
            const polylineWeight = isAlert ? 4 : 3;
            const dashArray = isAlert ? '8, 6' : '6, 6';

            const line = L.polyline(
              [
                [source.lat, source.lng],
                [target.lat, target.lng],
              ],
              {
                color: polylineColor,
                weight: polylineWeight,
                dashArray,
                opacity: 0.85,
              }
            );

            line.bindTooltip(
              `<b>Gravity Runoff Culvert</b><br/>${source.id} &rarr; ${target.id}<br/>Flow: ${source.flowVelocityMps} m/s`,
              {
                sticky: true,
                className: 'custom-leaflet-tooltip',
              }
            );

            line.addTo(networkGroup);
          }
        }
      });

      // Watershed Zone Polygons
      const watershedPolygon = L.polygon(
        [
          [37.785, -122.43],
          [37.788, -122.40],
          [37.765, -122.385],
          [37.75, -122.41],
          [37.755, -122.435],
        ],
        {
          color: '#3b6e64',
          fillColor: '#3b6e64',
          fillOpacity: 0.04,
          weight: 1.5,
          dashArray: '4, 4',
        }
      );
      watershedPolygon.bindTooltip('San Francisco Central Catchment Watershed Perimeter', {
        sticky: true,
      });
      watershedPolygon.addTo(networkGroup);
    }
  }, [sensors, activeLayer]);

  // Update Sensor Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // Filter sensors by activeLayer if applicable
    const visibleSensors = sensors.filter((s) => {
      if (activeLayer === 'silt') return s.status === 'SILT_WARNING' || s.soilDepositionCm > 30;
      if (activeLayer === 'flooding')
        return s.status === 'FLOOD_ALERT' || s.status === 'CRITICAL_OVERFLOW' || s.status === 'ELEVATED';
      return true;
    });

    visibleSensors.forEach((sensor) => {
      const isSelected = sensor.id === selectedSensorId;
      const totalOccupied = sensor.currentWaterLevelCm + sensor.soilDepositionCm;
      const occupiedPct = Math.min(100, Math.round((totalOccupied / sensor.maxDepthCm) * 100));

      let badgeColor = '#3b7e5c'; // green
      let pingColor = 'rgba(59, 126, 92, 0.4)';
      if (sensor.isUnderRepair) {
        badgeColor = '#b8772a'; // amber repair
        pingColor = 'rgba(184, 119, 42, 0.4)';
      } else if (sensor.status === 'FLOOD_ALERT' || sensor.status === 'CRITICAL_OVERFLOW') {
        badgeColor = '#c04b36'; // red
        pingColor = 'rgba(192, 75, 54, 0.5)';
      } else if (sensor.status === 'SILT_WARNING') {
        badgeColor = '#b8772a'; // orange
        pingColor = 'rgba(184, 119, 42, 0.5)';
      } else if (sensor.status === 'ELEVATED') {
        badgeColor = '#c4693b';
        pingColor = 'rgba(196, 105, 59, 0.5)';
      }

      const underRepairBadge = sensor.isUnderRepair
        ? `<span style="font-size: 8px; background: #fff3e0; color: #b8772a; border: 1px solid #ffcc80; padding: 1px 3px; border-radius: 3px; font-weight: bold; margin-left: 2px;">REPAIR</span>`
        : '';

      const customHtml = `
        <div class="custom-drainage-pin" style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: ${
          isSelected ? 'scale(1.22)' : 'scale(1)'
        }; transition: transform 0.2s ease;">
          ${
            (sensor.status === 'FLOOD_ALERT' || sensor.status === 'CRITICAL_OVERFLOW') && !sensor.isUnderRepair
              ? `<div style="position: absolute; top: 0; left: 50%; transform: translate(-50%, -15%); width: 44px; height: 44px; border-radius: 50%; background: ${pingColor}; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; pointer-events: none;"></div>`
              : ''
          }
          <div style="display: flex; align-items: center; gap: 4px; background: ${
            isSelected ? '#1b2b28' : '#ffffff'
          }; color: ${
        isSelected ? '#ffffff' : '#2d3a3a'
      }; border: 2px solid ${badgeColor}; padding: 3px 7px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.18); font-family: monospace; font-size: 11px; font-weight: bold;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: ${badgeColor}; display: inline-block;"></span>
            <span>${sensor.id}</span>
            ${underRepairBadge}
            <span style="font-size: 9px; color: ${
              isSelected ? '#80d2bd' : '#3b6e64'
            }; margin-left: 2px; padding: 1px 3px; background: ${
        isSelected ? 'rgba(255,255,255,0.1)' : '#f0f5f2'
      }; border-radius: 4px;">${occupiedPct}%</span>
          </div>
          <div style="width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid ${badgeColor}; margin-top: -1px;"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'drainage-leaflet-icon',
        iconSize: [70, 32],
        iconAnchor: [35, 30],
      });

      const marker = L.marker([sensor.lat, sensor.lng], { icon: customIcon });

      // Click Event
      marker.on('click', () => {
        onSelectSensor(sensor);
      });

      // Custom Popup
      const popupContent = document.createElement('div');
      popupContent.className = 'drainage-popup-content';
      popupContent.innerHTML = `
        <div style="padding: 2px; min-width: 220px; font-family: system-ui, sans-serif; color: #2d3a3a;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8e4; padding-bottom: 4px; margin-bottom: 6px;">
            <b style="font-size: 12px; color: #1e332f;">${sensor.name}</b>
            <span style="font-size: 10px; font-family: monospace; font-weight: bold; background: #eef5f2; color: #3b6e64; padding: 2px 5px; border-radius: 4px;">${
              sensor.id
            }</span>
          </div>
          <p style="font-size: 11px; color: #5f706b; margin: 0 0 6px 0; line-height: 1.3;">${
            sensor.locationDescription
          }</p>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #f8faf9; border: 1px solid #e2e8e4; padding: 6px; border-radius: 8px; font-size: 10px; margin-bottom: 8px;">
            <div>Water Depth: <b style="color: #2a7b8e;">${sensor.currentWaterLevelCm} cm</b></div>
            <div>Soil Silt: <b style="color: #966844;">${sensor.soilDepositionCm} cm</b></div>
            <div>Capacity: <b style="color: ${badgeColor};">${occupiedPct}%</b></div>
            <div>Neighbors: <b>${sensor.neighborCount} homes</b></div>
          </div>
          ${
            sensor.isUnderRepair
              ? `<div style="font-size: 10px; background: #fff8e1; color: #b8772a; border: 1px solid #ffe082; padding: 4px 6px; border-radius: 6px; margin-bottom: 8px; font-weight: 600;">
                  🛠️ Station Under Repair ${sensor.scheduledMaintenanceDate ? `• Scheduled: ${sensor.scheduledMaintenanceDate}` : ''}
                </div>`
              : ''
          }
          ${
            sensor.alertMessage && !sensor.isUnderRepair
              ? `<div style="font-size: 10px; background: #fdf0ed; color: #b83a24; border: 1px solid #f5c7be; padding: 4px 6px; border-radius: 6px; margin-bottom: 8px; font-weight: 500;">${sensor.alertMessage}</div>`
              : ''
          }
          <div style="display: flex; gap: 4px;">
            <button id="popup-inspect-${
              sensor.id
            }" style="flex: 1; padding: 6px 8px; background: #3b6e64; color: white; border: none; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
              Inspect & Maintenance
            </button>
            <button id="popup-alert-${
              sensor.id
            }" style="padding: 6px 8px; background: #c04b36; color: white; border: none; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
              Alert
            </button>
          </div>
        </div>
      `;

      // Attach button events after popup opens
      marker.bindPopup(popupContent, { maxWidth: 280 });
      marker.on('popupopen', () => {
        const inspectBtn = document.getElementById(`popup-inspect-${sensor.id}`);
        const alertBtn = document.getElementById(`popup-alert-${sensor.id}`);
        if (inspectBtn) {
          inspectBtn.onclick = () => onSelectSensor(sensor);
        }
        if (alertBtn) {
          alertBtn.onclick = () => onTriggerAlert(sensor);
        }
      });

      marker.addTo(markersGroup);
    });
  }, [sensors, selectedSensorId, activeLayer, onSelectSensor, onTriggerAlert]);

  // Center on Selected Sensor
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedSensorId) return;

    const sensor = sensors.find((s) => s.id === selectedSensorId);
    if (sensor) {
      map.panTo([sensor.lat, sensor.lng], { animate: true, duration: 0.5 });
    }
  }, [selectedSensorId, sensors]);

  return (
    <div
      id="leaflet-catchment-map"
      ref={mapContainerRef}
      className="w-full h-full min-h-[480px] z-0 rounded-b-2xl overflow-hidden"
      style={{ minHeight: '480px', width: '100%', height: '100%' }}
    />
  );
};
