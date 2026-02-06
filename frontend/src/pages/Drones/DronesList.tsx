import React, { useEffect, useState } from 'react';
import { Box, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, MenuItem, Typography, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDroneStore } from '@/stores/droneStore';
import { StatusChip } from '@/components/common/StatusChip';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDateTime } from '@/utils/formatting';
import { DroneCategory, DroneStatus } from '@/types';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';

export const DronesList: React.FC = () => {
  const navigate = useNavigate();
  const { drones, isLoading, fetchDrones } = useDroneStore();
  const [filterStatus, setFilterStatus] = useState<DroneStatus | ''>('');
  const [filterCategory, setFilterCategory] = useState<DroneCategory | ''>('');

  useEffect(() => {
    loadDronesData();
  }, [filterStatus, filterCategory]);

  const loadDronesData = () => {
    const params: any = {};
    if (filterStatus) params.status = filterStatus;
    if (filterCategory) params.category = filterCategory;
    fetchDrones(params);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">БПЛА</Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => navigate('/drones/new')}
        >
          Додати БПЛА
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            select
            label="Статус"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as DroneStatus)}
            sx={{ minWidth: 200 }}
            size="small"
          >
            <MenuItem value="">Всі</MenuItem>
            <MenuItem value="operational">Оперативний</MenuItem>
            <MenuItem value="maintenance">На обслуговуванні</MenuItem>
            <MenuItem value="damaged">Пошкоджений</MenuItem>
          </TextField>
          <TextField
            select
            label="Категорія"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as DroneCategory)}
            sx={{ minWidth: 200 }}
            size="small"
          >
            <MenuItem value="">Всі</MenuItem>
            <MenuItem value="reconnaissance">Розвідка</MenuItem>
            <MenuItem value="strike">Ударний</MenuItem>
            <MenuItem value="kamikaze">Камікадзе</MenuItem>
          </TextField>
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Серійний номер</TableCell>
              <TableCell>Модель</TableCell>
              <TableCell>Категорія</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell>Нальот (год)</TableCell>
              <TableCell>Дата набуття</TableCell>
              <TableCell align="right">Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {drones.map((drone) => (
              <TableRow key={drone.id} hover>
                <TableCell>{drone.serial_number}</TableCell>
                <TableCell>{drone.model}</TableCell>
                <TableCell>{drone.category}</TableCell>
                <TableCell>
                  <StatusChip type="drone" value={drone.current_status} />
                </TableCell>
                <TableCell>{drone.flight_hours.toFixed(1)}</TableCell>
                <TableCell>{formatDateTime(drone.acquisition_date)}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => navigate(`/drones/${drone.id}`)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton size="small" onClick={() => navigate(`/drones/${drone.id}/edit`)}>
                    <EditIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
