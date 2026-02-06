import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button } from '@mui/material';
import { writeoffService } from '@/api/writeoffs';
import { droneService } from '@/api/drones';
import { WriteOffRecord, DroneRecord } from '@/types';
import { StatusChip } from '@/components/common/StatusChip';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useNotificationStore } from '@/stores/notificationStore';
import { formatDateTime } from '@/utils/formatting';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

export const WriteoffsList: React.FC = () => {
  const [writeoffRecords, setWriteoffRecords] = useState<WriteOffRecord[]>([]);
  const [droneLookup, setDroneLookup] = useState<Record<number, DroneRecord>>({});
  const [actionDialog, setActionDialog] = useState({ visible: false, recordId: 0, actionType: '' });
  const { showSuccess, showError } = useNotificationStore();

  useEffect(() => {
    fetchWriteoffData();
  }, []);

  const fetchWriteoffData = async () => {
    try {
      const writeoffData = await writeoffService.fetchAll({ limit: 100 });
      setWriteoffRecords(writeoffData.items);

      const droneIds = [...new Set(writeoffData.items.map(w => w.drone_id))];
      const droneDataMap: Record<number, DroneRecord> = {};
      
      await Promise.all(
        droneIds.map(async (id) => {
          try {
            const drone = await droneService.fetchById(id);
            droneDataMap[id] = drone;
          } catch (err) {
            console.error(`Drone ${id} loading error:`, err);
          }
        })
      );
      
      setDroneLookup(droneDataMap);
    } catch (error) {
      showError('Помилка завантаження списань');
    }
  };

  const openApprovalDialog = (recordId: number) => {
    setActionDialog({ visible: true, recordId, actionType: 'approve' });
  };

  const openRejectionDialog = (recordId: number) => {
    setActionDialog({ visible: true, recordId, actionType: 'reject' });
  };

  const performWriteoffAction = async () => {
    const { recordId, actionType } = actionDialog;
    try {
      if (actionType === 'approve') {
        await writeoffService.approve(recordId);
        showSuccess('Списання затверджено');
      } else {
        await writeoffService.reject(recordId, 'Відхилено через невідповідність критеріям');
        showSuccess('Списання відхилено');
      }
      await fetchWriteoffData();
    } catch (error) {
      showError('Помилка обробки запиту');
    } finally {
      setActionDialog({ visible: false, recordId: 0, actionType: '' });
    }
  };

  const getReasonLabel = (reason: string): string => {
    const reasonMap: Record<string, string> = {
      combat_loss: 'Бойові втрати',
      technical_failure: 'Технічна несправність',
      obsolete: 'Застарілість',
      damaged_beyond_repair: 'Пошкодження без можливості відновлення',
      other: 'Інше',
    };
    return reasonMap[reason] || reason;
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Списання БПЛА
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>БПЛА</TableCell>
              <TableCell>Причина</TableCell>
              <TableCell>Опис</TableCell>
              <TableCell>Дата інциденту</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell align="right">Дії</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {writeoffRecords.map((record) => {
              const relatedDrone = droneLookup[record.drone_id];
              return (
                <TableRow key={record.id}>
                  <TableCell>#{record.id}</TableCell>
                  <TableCell>
                    {relatedDrone ? `${relatedDrone.model} (${relatedDrone.serial_number})` : `БПЛА #${record.drone_id}`}
                  </TableCell>
                  <TableCell>{getReasonLabel(record.reason)}</TableCell>
                  <TableCell>{record.description.substring(0, 50)}...</TableCell>
                  <TableCell>{formatDateTime(record.incident_date)}</TableCell>
                  <TableCell>
                    <StatusChip type="writeoff" value={record.writeoff_status} />
                  </TableCell>
                  <TableCell align="right">
                    {record.writeoff_status === 'pending' && (
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => openApprovalDialog(record.id)}
                        >
                          Затвердити
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={() => openRejectionDialog(record.id)}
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
        isVisible={actionDialog.visible}
        titleText={actionDialog.actionType === 'approve' ? 'Затвердити списання?' : 'Відхилити списання?'}
        messageText={actionDialog.actionType === 'approve'
          ? 'Підтвердження призведе до остаточного списання БПЛА з реєстру.'
          : 'Запит на списання буде відхилено і БПЛА залишиться в реєстрі.'}
        onConfirmAction={performWriteoffAction}
        onCancelAction={() => setActionDialog({ visible: false, recordId: 0, actionType: '' })}
        isDangerous={actionDialog.actionType === 'approve'}
      />
    </Box>
  );
};
