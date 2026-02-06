import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, TextField, Button, Grid, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { droneService } from '@/api/drones';
import { writeoffService } from '@/api/writeoffs';
import { useNotificationStore } from '@/stores/notificationStore';
import { DroneRecord, WriteOffReason } from '@/types';
import SaveIcon from '@mui/icons-material/Save';

export const WriteoffForm: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationStore();
  const [availableDrones, setAvailableDrones] = useState<DroneRecord[]>([]);

  const [writeoffFormData, setWriteoffFormData] = useState({
    droneId: '',
    reason: '' as WriteOffReason | '',
    description: '',
    incidentDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadDrones();
  }, []);

  const loadDrones = async () => {
    try {
      const response = await droneService.fetchAll({ limit: 200 });
      setAvailableDrones(response.items);
    } catch (error) {
      showError('Помилка завантаження дронів');
    }
  };

  const modifyFormField = <K extends keyof typeof writeoffFormData>(
    field: K,
    value: typeof writeoffFormData[K]
  ) => {
    setWriteoffFormData(prev => ({ ...prev, [field]: value }));
  };

  const submitWriteoffForm = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!writeoffFormData.droneId || !writeoffFormData.reason || !writeoffFormData.description) {
      showError('Заповніть всі обов\'язкові поля');
      return;
    }

    try {
      await writeoffService.create({
        drone_id: Number(writeoffFormData.droneId),
        reason: writeoffFormData.reason as WriteOffReason,
        description: writeoffFormData.description,
        incident_date: new Date(writeoffFormData.incidentDate).toISOString(),
      });
      showSuccess('Запит на списання створено');
      navigate('/writeoffs');
    } catch (error) {
      showError('Помилка створення запиту');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Новий запит на списання
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={submitWriteoffForm}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                select
                label="Виберіть БПЛА"
                value={writeoffFormData.droneId}
                onChange={(e) => modifyFormField('droneId', e.target.value)}
              >
                {availableDrones.map((drone) => (
                  <MenuItem key={drone.id} value={drone.id}>
                    {drone.model} - {drone.serial_number}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Причина списання"
                value={writeoffFormData.reason}
                onChange={(e) => modifyFormField('reason', e.target.value as WriteOffReason)}
              >
                <MenuItem value="combat_loss">Бойові втрати</MenuItem>
                <MenuItem value="technical_failure">Технічна несправність</MenuItem>
                <MenuItem value="obsolete">Застарілість</MenuItem>
                <MenuItem value="damaged_beyond_repair">Пошкодження без можливості відновлення</MenuItem>
                <MenuItem value="other">Інше</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Дата інциденту"
                value={writeoffFormData.incidentDate}
                onChange={(e) => modifyFormField('incidentDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={4}
                label="Детальний опис"
                value={writeoffFormData.description}
                onChange={(e) => modifyFormField('description', e.target.value)}
                helperText="Опишіть обставини та причини списання"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => navigate('/writeoffs')}>
                  Скасувати
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
                  Подати запит
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};
