import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { adminService } from '@/api/admin';
import { useNotificationStore } from '@/stores/notificationStore';
import { MilitaryUnit } from '@/types';
import AddIcon from '@mui/icons-material/Add';

export const Units: React.FC = () => {
  const [militaryUnits, setMilitaryUnits] = useState<MilitaryUnit[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { showSuccess, showError } = useNotificationStore();
  
  const [newUnit, setNewUnit] = useState({
    name: '',
    code: '',
  });

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      const units = await adminService.getUnits();
      setMilitaryUnits(units);
    } catch (error) {
      showError('Помилка завантаження підрозділів');
    }
  };

  const createNewUnit = async () => {
    if (!newUnit.name || !newUnit.code) {
      showError('Заповніть всі поля');
      return;
    }

    try {
      await adminService.createUnit(newUnit);
      showSuccess('Підрозділ створено');
      setDialogOpen(false);
      setNewUnit({ name: '', code: '' });
      await fetchUnits();
    } catch (error) {
      showError('Помилка створення підрозділу');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Військові підрозділи</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
          Додати підрозділ
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Назва</TableCell>
              <TableCell>Код</TableCell>
              <TableCell>Створено</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {militaryUnits.map((unit) => (
              <TableRow key={unit.id}>
                <TableCell>#{unit.id}</TableCell>
                <TableCell>{unit.name}</TableCell>
                <TableCell>{unit.code}</TableCell>
                <TableCell>{new Date(unit.created_at).toLocaleDateString('uk-UA')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Новий підрозділ</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Назва підрозділу"
            value={newUnit.name}
            onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
          />
          <TextField
            fullWidth
            label="Код підрозділу"
            value={newUnit.code}
            onChange={(e) => setNewUnit({ ...newUnit, code: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Скасувати</Button>
          <Button onClick={createNewUnit} variant="contained">Створити</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
