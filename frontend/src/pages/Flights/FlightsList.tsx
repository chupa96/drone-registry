import React, { useEffect, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Typography, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { flightService } from '@/api/flights';
import { droneService } from '@/api/drones';
import { FlightMission, DroneRecord } from '@/types';
import { formatDateTime, formatDuration } from '@/utils/formatting';
import { StatusChip } from '@/components/common/StatusChip';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import AddIcon from '@mui/icons-material/Add';

export const FlightsList: React.FC = () => {
  const navigate = useNavigate();
  const [missions, setMissions] = useState<FlightMission[]>([]);
  const [droneMapping, setDroneMapping] = useState<Map<number, DroneRecord>>(new Map());
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    loadFlightMissions();
  }, []);

  const loadFlightMissions = async () => {
    setIsLoadingData(true);
    try {
      const missionResponse = await flightService.fetchAll({ limit: 100 });
      setMissions(missionResponse.items);

      const droneIds = [...new Set(missionResponse.items.map(m => m.drone_id))];
      const droneData = new Map<number, DroneRecord>();
      
      await Promise.all(
        droneIds.map(async (droneId) => {
          try {
            const drone = await droneService.fetchById(droneId);
            droneData.set(droneId, drone);
          } catch (err) {
            console.error(`Failed to load drone ${droneId}:`, err);
          }
        })
      );
      
      setDroneMapping(droneData);
    } catch (error) {
      console.error('Failed to load missions:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const getMissionDuration = (mission: FlightMission): string => {
    if (mission.duration_minutes) {
      return formatDuration(mission.duration_minutes);
    }
    if (mission.start_time && mission.end_time) {
      const start = new Date(mission.start_time);
      const end = new Date(mission.end_time);
      const diffMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);
      return formatDuration(diffMinutes);
    }
    return '—';
  };

  if (isLoadingData) return <LoadingSpinner />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Реєстр польотів</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/flights/new')}>
          Новий політ
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>БПЛА</TableCell>
              <TableCell>Тип місії</TableCell>
              <TableCell>Початок</TableCell>
              <TableCell>Завершення</TableCell>
              <TableCell>Тривалість</TableCell>
              <TableCell>Статус</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {missions.map((mission) => {
              const associatedDrone = droneMapping.get(mission.drone_id);
              return (
                <TableRow key={mission.id} hover onClick={() => navigate(`/flights/${mission.id}`)} sx={{ cursor: 'pointer' }}>
                  <TableCell>#{mission.id}</TableCell>
                  <TableCell>{associatedDrone ? `${associatedDrone.model} (${associatedDrone.serial_number})` : `БПЛА #${mission.drone_id}`}</TableCell>
                  <TableCell>
                    <Chip label={mission.mission_type} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>{formatDateTime(mission.start_time)}</TableCell>
                  <TableCell>{mission.end_time ? formatDateTime(mission.end_time) : 'В процесі'}</TableCell>
                  <TableCell>{getMissionDuration(mission)}</TableCell>
                  <TableCell>
                    <StatusChip type="mission" value={mission.mission_status} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
