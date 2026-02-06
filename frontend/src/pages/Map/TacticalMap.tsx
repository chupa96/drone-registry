import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { Box, Paper, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { geoService } from '@/api/geo';
import { MapHeatmapData } from '@/types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ukraineCenter: [number, number] = [48.3794, 31.1656];

const droneIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const TacticalMap: React.FC = () => {
  const [mapViewMode, setMapViewMode] = useState<'positions' | 'heatmap'>('positions');
  const [heatmapData, setHeatmapData] = useState<MapHeatmapData[]>([]);

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    try {
      const heatmap = await geoService.getHeatmapData();
      setHeatmapData(heatmap);
    } catch (error) {
      console.error('Map data fetch error:', error);
    }
  };

  const handleViewModeChange = (_: React.MouseEvent<HTMLElement>, newMode: 'positions' | 'heatmap' | null) => {
    if (newMode !== null) {
      setMapViewMode(newMode);
    }
  };

  const mockPositions = [
    { id: 1, lat: 50.4501, lon: 30.5234, drone: 'Mavic-001', status: 'active' },
    { id: 2, lat: 49.8397, lon: 24.0297, drone: 'Mavic-002', status: 'active' },
    { id: 3, lat: 46.4825, lon: 30.7233, drone: 'Mavic-003', status: 'active' },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" fontWeight="bold">
          Тактична карта БПЛА
        </Typography>
        <ToggleButtonGroup
          value={mapViewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
        >
          <ToggleButton value="positions">Позиції</ToggleButton>
          <ToggleButton value="heatmap">Теплокарта</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Paper sx={{ p: 0, height: '700px', overflow: 'hidden' }}>
        <MapContainer
          center={ukraineCenter}
          zoom={6}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mapViewMode === 'positions' && mockPositions.map((pos) => (
            <Marker key={pos.id} position={[pos.lat, pos.lon]} icon={droneIcon}>
              <Popup>
                <strong>{pos.drone}</strong><br />
                Статус: {pos.status}
              </Popup>
            </Marker>
          ))}

          {mapViewMode === 'heatmap' && heatmapData.map((point, idx) => (
            <Circle
              key={idx}
              center={[point.coordinates.latitude, point.coordinates.longitude]}
              radius={point.intensity * 1000}
              pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.3 }}
            />
          ))}
        </MapContainer>
      </Paper>
    </Box>
  );
};
