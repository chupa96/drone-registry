import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, TextField, Button, Grid, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { droneService } from '@/api/drones';
import { adminService } from '@/api/admin';
import { transferService } from '@/api/transfers';
import { useNotificationStore } from '@/stores/notificationStore';
import { DroneRecord, MilitaryUnit } from '@/types';
import SaveIcon from '@mui/icons-material/Save';

export const TransferForm: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationStore();
  const [drones, setDrones] = useState<DroneRecord[]>([]);
  const [units, setUnits] = useState<MilitaryUnit[]>([]);

  const [transferForm, setTransferForm] = useState({
    droneId: '',
    fromUnitId: '',
    toUnitId: '',
    transferReason: '',
  });

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const [dronesData, unitsData] = await Promise.all([
        droneService.fetchAll({ limit: 200 }),
        adminService.getUnits(),
      ]);
      setDrones(dronesData.items);
      setUnits(unitsData);
    } catch (error) {
      showError('Помилка завантаження даних форми');
    }
  };

  const updateFormField = <K extends keyof typeof transferForm>(
    field: K,
    value: typeof transferForm[K]
  ) => {
    setTransferForm(prev => ({ ...prev, [field]: value }));
  };

  const submitTransferRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!transferForm.droneId || !transferForm.fromUnitId || !transferForm.toUnitId) {
      showError('Заповніть всі поля');
      return;
    }

    try {
      await transferService.create({
        drone_id: Number(transferForm.droneId),
        from_unit_id: Number(transferForm.fromUnitId),
        to_unit_id: Number(transferForm.toUnitId),
        reason: transferForm.transferReason,
      });
      showSuccess('Запит на переміщення створено');
      navigate('/transfers');
    } catch (error) {
      showError('Помилка створення запиту');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Новий запит на переміщення
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={submitTransferRequest}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                select
                label="Виберіть БПЛА"
                value={transferForm.droneId}
                onChange={(e) => updateFormField('droneId', e.target.value)}
              >
                {drones.map((drone) => (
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
                label="З підрозділу"
                value={transferForm.fromUnitId}
                onChange={(e) => updateFormField('fromUnitId', e.target.value)}
              >
                {units.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>{unit.name}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="До підрозділу"
                value={transferForm.toUnitId}
                onChange={(e) => updateFormField('toUnitId', e.target.value)}
              >
                {units.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>{unit.name}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={3}
                label="Причина переміщення"
                value={transferForm.transferReason}
                onChange={(e) => updateFormField('transferReason', e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => navigate('/transfers')}>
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
