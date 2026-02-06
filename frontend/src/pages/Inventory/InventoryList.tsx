import React, { useEffect } from 'react';
import { Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton } from '@mui/material';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useNavigate } from 'react-router-dom';
import { StatusChip } from '@/components/common/StatusChip';
import { formatDateTime } from '@/utils/formatting';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';

export const InventoryList: React.FC = () => {
  const navigate = useNavigate();
  const { items, fetchItems, isLoading } = useInventoryStore();

  useEffect(() => {
    fetchItems();
  }, []);

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Інвентар</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/inventory/new')}>
          Додати позицію
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Назва</TableCell>
              <TableCell>Тип</TableCell>
              <TableCell>Кількість</TableCell>
              <TableCell>Місцезнаходження</TableCell>
              <TableCell>Стан</TableCell>
              <TableCell>Оновлено</TableCell>
              <TableCell align="right">Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell>#{item.id}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.item_type}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>{item.location}</TableCell>
                <TableCell>
                  <StatusChip type="condition" value={item.condition} />
                </TableCell>
                <TableCell>{formatDateTime(item.updated_at)}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => navigate(`/inventory/${item.id}`)}>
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
