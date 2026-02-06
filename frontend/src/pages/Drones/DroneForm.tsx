import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, Typography, TextField, Button, Grid, MenuItem } from '@mui/material';
import { useDroneStore } from '@/stores/droneStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { adminService } from '@/api/admin';
import { MilitaryUnit, DroneCategory } from '@/types';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';

interface DroneFormData {
  serial_number: string;
  registration_number: string;
  model: string;
  manufacturer: string;
  category: DroneCategory | '';
  current_unit_id: number | '';
  acquisition_date: string;
  specifications: {
    max_speed: number | '';
    max_range: number | '';
    max_altitude: number | '';
    payload_capacity: number | '';
    battery_capacity: number | '';
    camera_resolution: string;
  };
}

export const DroneForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = id !== 'new';
  const { selectedDrone, fetchDroneById, createDrone, updateDrone } = useDroneStore();
  const { showSuccess, showError } = useNotificationStore();
  const [units, setUnits] = useState<MilitaryUnit[]>([]);

  const [formData, setFormData] = useState<DroneFormData>({
    serial_number: '',
    registration_number: '',
    model: '',
    manufacturer: '',
    category: '',
    current_unit_id: '',
    acquisition_date: new Date().toISOString().split('T')[0],
    specifications: {
      max_speed: '',
      max_range: '',
      max_altitude: '',
      payload_capacity: '',
      battery_capacity: '',
      camera_resolution: '',
    },
  });

  useEffect(() => {
    loadUnits();
    if (isEditMode && id) {
      fetchDroneById(Number(id));
    }
  }, [id]);

  useEffect(() => {
    if (isEditMode && selectedDrone) {
      setFormData({
        serial_number: selectedDrone.serial_number,
        registration_number: selectedDrone.registration_number,
        model: selectedDrone.model,
        manufacturer: selectedDrone.manufacturer,
        category: selectedDrone.category,
        current_unit_id: selectedDrone.current_unit_id,
        acquisition_date: selectedDrone.acquisition_date.split('T')[0],
        specifications: {
          max_speed: selectedDrone.specifications.max_speed || '',
          max_range: selectedDrone.specifications.max_range || '',
          max_altitude: selectedDrone.specifications.max_altitude || '',
          payload_capacity: selectedDrone.specifications.payload_capacity || '',
          battery_capacity: selectedDrone.specifications.battery_capacity || '',
          camera_resolution: selectedDrone.specifications.camera_resolution || '',
        },
      });
    }
  }, [selectedDrone]);

  const loadUnits = async () => {
    try {
      const data = await adminService.getUnits();
      setUnits(data);
    } catch (error) {
      console.error('Failed to load units:', error);
    }
  };

  const handleFieldChange = (field: keyof DroneFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSpecChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      specifications: { ...prev.specifications, [field]: e.target.value },
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        ...formData,
        category: formData.category as any,
        current_unit_id: Number(formData.current_unit_id),
        specifications: Object.fromEntries(
          Object.entries(formData.specifications).filter(([_, v]) => v !== '')
        ),
      };

      if (isEditMode && id) {
        await updateDrone(Number(id), payload);
        showSuccess('БПЛА успішно оновлено');
      } else {
        await createDrone(payload);
        showSuccess('БПЛА успішно створено');
      }
      navigate('/drones');
    } catch (error) {
      showError('Помилка збереження даних');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        {isEditMode ? 'Редагування БПЛА' : 'Новий БПЛА'}
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={handleFormSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Серійний номер"
                value={formData.serial_number}
                onChange={handleFieldChange('serial_number')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Реєстраційний номер"
                value={formData.registration_number}
                onChange={handleFieldChange('registration_number')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Виробник"
                value={formData.manufacturer}
                onChange={handleFieldChange('manufacturer')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Модель"
                value={formData.model}
                onChange={handleFieldChange('model')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Категорія"
                value={formData.category}
                onChange={handleFieldChange('category')}
              >
                <MenuItem value="reconnaissance">Розвідка</MenuItem>
                <MenuItem value="strike">Ударний</MenuItem>
                <MenuItem value="kamikaze">Камікадзе</MenuItem>
                <MenuItem value="transport">Транспортний</MenuItem>
                <MenuItem value="electronic_warfare">РЕБ</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Підрозділ"
                value={formData.current_unit_id}
                onChange={handleFieldChange('current_unit_id')}
              >
                {units.map(unit => (
                  <MenuItem key={unit.id} value={unit.id}>{unit.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Дата набуття"
                value={formData.acquisition_date}
                onChange={handleFieldChange('acquisition_date')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Технічні характеристики</Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Макс. швидкість (км/год)"
                value={formData.specifications.max_speed}
                onChange={handleSpecChange('max_speed')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Макс. дальність (км)"
                value={formData.specifications.max_range}
                onChange={handleSpecChange('max_range')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Макс. висота (м)"
                value={formData.specifications.max_altitude}
                onChange={handleSpecChange('max_altitude')}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Корисне навантаження (кг)"
                value={formData.specifications.payload_capacity}
                onChange={handleSpecChange('payload_capacity')}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate('/drones')}
                >
                  Скасувати
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                >
                  Зберегти
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};
