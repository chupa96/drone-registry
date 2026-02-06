import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, Grid, Button, Divider } from '@mui/material';
import { useDroneStore } from '@/stores/droneStore';
import { eventService } from '@/api/events';
import { StatusChip } from '@/components/common/StatusChip';
import { EventTimeline } from '@/components/common/EventTimeline';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDateTime, formatNumber } from '@/utils/formatting';
import { AuditEvent } from '@/types';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';

export const DroneDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { selectedDrone, fetchDroneById, isLoading } = useDroneStore();
  const [droneEvents, setDroneEvents] = useState<AuditEvent[]>([]);

  useEffect(() => {
    if (id) {
      fetchDroneById(Number(id));
      loadDroneHistory(Number(id));
    }
  }, [id]);

  const loadDroneHistory = async (droneId: number) => {
    try {
      const response = await eventService.fetchAll({ entity_type: 'drone', entity_id: droneId });
      setDroneEvents(response.items);
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  };

  if (isLoading || !selectedDrone) return <LoadingSpinner />;

  const specs = selectedDrone.specifications;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/drones')}>
            Назад
          </Button>
          <Typography variant="h4" fontWeight="bold">
            {selectedDrone.model} - {selectedDrone.serial_number}
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<EditIcon />}
          onClick={() => navigate(`/drones/${id}/edit`)}
        >
          Редагувати
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Основна інформація</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Серійний номер</Typography>
                <Typography variant="body1" fontWeight="bold">{selectedDrone.serial_number}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Реєстраційний номер</Typography>
                <Typography variant="body1" fontWeight="bold">{selectedDrone.registration_number}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Виробник</Typography>
                <Typography variant="body1">{selectedDrone.manufacturer}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Модель</Typography>
                <Typography variant="body1">{selectedDrone.model}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Статус</Typography>
                <StatusChip type="drone" value={selectedDrone.current_status} size="medium" />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Нальот</Typography>
                <Typography variant="body1" fontWeight="bold">{formatNumber(selectedDrone.flight_hours, 1)} год</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">Дата набуття</Typography>
                <Typography variant="body1">{formatDateTime(selectedDrone.acquisition_date)}</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Технічні характеристики</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              {specs.max_speed && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Макс. швидкість</Typography>
                  <Typography variant="body1">{specs.max_speed} км/год</Typography>
                </Grid>
              )}
              {specs.max_range && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Макс. дальність</Typography>
                  <Typography variant="body1">{specs.max_range} км</Typography>
                </Grid>
              )}
              {specs.max_altitude && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Макс. висота</Typography>
                  <Typography variant="body1">{specs.max_altitude} м</Typography>
                </Grid>
              )}
              {specs.payload_capacity && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Корисне навантаження</Typography>
                  <Typography variant="body1">{specs.payload_capacity} кг</Typography>
                </Grid>
              )}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Історія подій</Typography>
            <Divider sx={{ mb: 2 }} />
            {droneEvents.length > 0 ? (
              <EventTimeline events={droneEvents} showHashChain />
            ) : (
              <Typography color="text.secondary">Немає записів подій</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
