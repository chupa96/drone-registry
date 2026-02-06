import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Alert } from '@mui/material';
import { transferService } from '@/api/transfers';
import { droneService } from '@/api/drones';
import { TransferRequest, DroneRecord } from '@/types';
import { StatusChip } from '@/components/common/StatusChip';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useNotificationStore } from '@/stores/notificationStore';
import { formatDateTime } from '@/utils/formatting';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

export const TransfersList: React.FC = () => {
  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>([]);
  const [droneCache, setDroneCache] = useState<Map<number, DroneRecord>>(new Map());
  const [confirmDialogState, setConfirmDialogState] = useState({ open: false, transferId: 0, action: '' });
  const { showSuccess, showError } = useNotificationStore();

  useEffect(() => {
    loadTransferData();
  }, []);

  const loadTransferData = async () => {
    try {
      const response = await transferService.fetchAll({ limit: 100 });
      setTransferRequests(response.items);

      const uniqueDroneIds = [...new Set(response.items.map(t => t.drone_id))];
      const droneMap = new Map<number, DroneRecord>();
      
      for (const droneId of uniqueDroneIds) {
        try {
          const droneData = await droneService.fetchById(droneId);
          droneMap.set(droneId, droneData);
        } catch (err) {
          console.error(`Drone ${droneId} fetch error:`, err);
        }
      }
      
      setDroneCache(droneMap);
    } catch (error) {
      showError('Помилка завантаження переміщень');
    }
  };

  const initiateApproval = (transferId: number) => {
    setConfirmDialogState({ open: true, transferId, action: 'approve' });
  };

  const initiateRejection = (transferId: number) => {
    setConfirmDialogState({ open: true, transferId, action: 'reject' });
  };

  const executeTransferAction = async () => {
    const { transferId, action } = confirmDialogState;
    try {
      if (action === 'approve') {
        await transferService.approve(transferId);
        showSuccess('Переміщення затверджено');
      } else {
        await transferService.reject(transferId, 'Відхилено адміністратором');
        showSuccess('Переміщення відхилено');
      }
      await loadTransferData();
    } catch (error) {
      showError('Помилка виконання дії');
    } finally {
      setConfirmDialogState({ open: false, transferId: 0, action: '' });
    }
  };

  const pendingTransfers = transferRequests.filter(t => t.transfer_status === 'pending');

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Переміщення БПЛА між підрозділами
      </Typography>

      {pendingTransfers.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Очікує затвердження: {pendingTransfers.length} запитів
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>БПЛА</TableCell>
              <TableCell>Від підрозділу</TableCell>
              <TableCell>До підрозділу</TableCell>
              <TableCell>Причина</TableCell>
              <TableCell>Дата запиту</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell align="right">Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transferRequests.map((transfer) => {
              const associatedDrone = droneCache.get(transfer.drone_id);
              return (
                <TableRow key={transfer.id}>
                  <TableCell>#{transfer.id}</TableCell>
                  <TableCell>
                    {associatedDrone ? `${associatedDrone.model} (${associatedDrone.serial_number})` : `#${transfer.drone_id}`}
                  </TableCell>
                  <TableCell>Підрозділ #{transfer.from_unit_id}</TableCell>
                  <TableCell>Підрозділ #{transfer.to_unit_id}</TableCell>
                  <TableCell>{transfer.reason}</TableCell>
                  <TableCell>{formatDateTime(transfer.requested_at)}</TableCell>
                  <TableCell>
                    <StatusChip type="transfer" value={transfer.transfer_status} />
                  </TableCell>
                  <TableCell align="right">
                    {transfer.transfer_status === 'pending' && (
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => initiateApproval(transfer.id)}
                        >
                          Затвердити
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={() => initiateRejection(transfer.id)}
                        >
                          Відхилити
                        </Button>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <ConfirmDialog
        isVisible={confirmDialogState.open}
        titleText={confirmDialogState.action === 'approve' ? 'Затвердити переміщення?' : 'Відхилити переміщення?'}
        messageText={confirmDialogState.action === 'approve' 
          ? 'Ви впевнені, що хочете затвердити це переміщення БПЛА?' 
          : 'Ви впевнені, що хочете відхилити цей запит?'}
        onConfirmAction={executeTransferAction}
        onCancelAction={() => setConfirmDialogState({ open: false, transferId: 0, action: '' })}
        isDangerous={confirmDialogState.action === 'reject'}
      />
    </Box>
  );
};
