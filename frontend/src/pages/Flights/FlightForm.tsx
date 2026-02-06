import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, Grid, TextField, Button, MenuItem } from '@mui/material';
import { flightService } from '@/api/flights';
import { droneService } from '@/api/drones';
import { useNotificationStore } from '@/stores/notificationStore';
import { DroneRecord, MissionType } from '@/types';
import SaveIcon from '@mui/icons-material/Save';

export const FlightForm: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationStore();
  const [availableDrones, setAvailableDrones] = useState<DroneRecord[]>([]);
  
  const [missionData, setMissionData] = useState({
    drone_id: '',
    mission_type: '' as MissionType | '',
    start_time: new Date().toISOString().slice(0, 16),
    departure_lat: '',
    departure_lon: '',
    notes: '',
  });

  useEffect(() => {
    fetchOperationalDrones();
  }, []);

  const fetchOperationalDrones = async () => {
    try {
      const response = await droneService.fetchAll({ status: 'operational', limit: 100 });
      setAvailableDrones(response.items);
    } catch (error) {
      showError('Не вдалося завантажити список дронів');
    }
  };

  const updateField = <K extends keyof typeof missionData>(field: K, value: typeof missionData[K]) => {
    setMissionData(prev => ({ ...prev, [field]: value }));
  };

  const handleMissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!missionData.drone_id || !missionData.mission_type || !missionData.departure_lat || !missionData.departure_lon) {
      showError('Заповніть всі обов\'язкові поля');
      return;
    }

    try {
      await flightService.create({
        drone_id: Number(missionData.drone_id),
        mission_type: missionData.mission_type as MissionType,
        start_time: new Date(missionData.start_time).toISOString(),
        departure_location: {
          latitude: parseFloat(missionData.departure_lat),
          longitude: parseFloat(missionData.departure_lon),
        },
        notes: missionData.notes || null,
        operator_id: 1,
        mission_status: 'in_progress',
      });
      
      showSuccess('Політ успішно зареєстровано');
      navigate('/flights');
    } catch (error) {
      showError('Помилка реєстрації польоту');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Реєстрація нового польоту
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={handleMissionSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Виберіть БПЛА"
                value={missionData.drone_id}
                onChange={(e) => updateField('drone_id', e.target.value)}
              >
                {availableDrones.map((drone) => (
                  <MenuItem key={drone.id} value={drone.id}>
                    {drone.model} - {drone.serial_number} ({drone.category})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Тип місії"
                value={missionData.mission_type}
                onChange={(e) => updateField('mission_type', e.target.value as MissionType)}
              >
                <MenuItem value="reconnaissance">Розвідка</MenuItem>
                <MenuItem value="strike">Ударна операція</MenuItem>
                <MenuItem value="patrol">Патрулювання</MenuItem>
                <MenuItem value="training">Навчання</MenuItem>
                <MenuItem value="transport">Транспортна</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="datetime-local"
                label="Час вильоту"
                value={missionData.start_time}
                onChange={(e) => updateField('start_time', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Координати вильоту</Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Широта (Latitude)"
                value={missionData.departure_lat}
                onChange={(e) => updateField('departure_lat', e.target.value)}
                inputProps={{ step: '0.000001' }}
                helperText="Діапазон: -90 до 90"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Довгота (Longitude)"
                value={missionData.departure_lon}
                onChange={(e) => updateField('departure_lon', e.target.value)}
                inputProps={{ step: '0.000001' }}
                helperText="Діапазон: -180 до 180"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Примітки"
                value={missionData.notes}
                onChange={(e) => updateField('notes', e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => navigate('/flights')}>
                  Скасувати
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
                  Зареєструвати політ
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};
