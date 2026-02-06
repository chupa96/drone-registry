import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, Typography, TextField, Button, Grid, MenuItem } from '@mui/material';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { adminService } from '@/api/admin';
import { ItemCondition, MilitaryUnit } from '@/types';
import SaveIcon from '@mui/icons-material/Save';

export const InventoryForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = id !== 'new';
  const { selectedItem, fetchItemById, createItem, updateItem } = useInventoryStore();
  const { showSuccess, showError } = useNotificationStore();
  const [militaryUnits, setMilitaryUnits] = useState<MilitaryUnit[]>([]);

  const [itemData, setItemData] = useState({
    item_type: '',
    name: '',
    quantity: 0,
    unit_id: '',
    location: '',
    condition: '' as ItemCondition | '',
    notes: '',
  });

  useEffect(() => {
    loadMilitaryUnits();
    if (isEditMode && id) {
      fetchItemById(Number(id));
    }
  }, [id]);

  useEffect(() => {
    if (isEditMode && selectedItem) {
      setItemData({
        item_type: selectedItem.item_type,
        name: selectedItem.name,
        quantity: selectedItem.quantity,
        unit_id: selectedItem.unit_id.toString(),
        location: selectedItem.location,
        condition: selectedItem.condition,
        notes: selectedItem.notes || '',
      });
    }
  }, [selectedItem]);

  const loadMilitaryUnits = async () => {
    try {
      const data = await adminService.getUnits();
      setMilitaryUnits(data);
    } catch (error) {
      showError('Не вдалося завантажити підрозділи');
    }
  };

  const modifyField = <K extends keyof typeof itemData>(field: K, value: typeof itemData[K]) => {
    setItemData(prev => ({ ...prev, [field]: value }));
  };

  const submitInventoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...itemData,
        unit_id: Number(itemData.unit_id),
        condition: itemData.condition as ItemCondition,
      };

      if (isEditMode && id) {
        await updateItem(Number(id), payload);
        showSuccess('Позицію оновлено');
      } else {
        await createItem(payload);
        showSuccess('Позицію створено');
      }
      navigate('/inventory');
    } catch (error) {
      showError('Помилка збереження');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        {isEditMode ? 'Редагування позиції' : 'Нова позиція'}
      </Typography>

      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={submitInventoryForm}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Тип елемента"
                value={itemData.item_type}
                onChange={(e) => modifyField('item_type', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Назва"
                value={itemData.name}
                onChange={(e) => modifyField('name', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Кількість"
                value={itemData.quantity}
                onChange={(e) => modifyField('quantity', Number(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Підрозділ"
                value={itemData.unit_id}
                onChange={(e) => modifyField('unit_id', e.target.value)}
              >
                {militaryUnits.map(unit => (
                  <MenuItem key={unit.id} value={unit.id}>{unit.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Місцезнаходження"
                value={itemData.location}
                onChange={(e) => modifyField('location', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                select
                label="Стан"
                value={itemData.condition}
                onChange={(e) => modifyField('condition', e.target.value as ItemCondition)}
              >
                <MenuItem value="new">Новий</MenuItem>
                <MenuItem value="good">Добрий</MenuItem>
                <MenuItem value="fair">Задовільний</MenuItem>
                <MenuItem value="poor">Поганий</MenuItem>
                <MenuItem value="unusable">Непридатний</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Примітки"
                value={itemData.notes}
                onChange={(e) => modifyField('notes', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => navigate('/inventory')}>
                  Скасувати
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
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
