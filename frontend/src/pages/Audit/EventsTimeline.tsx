import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import { eventService } from '@/api/events';
import { AuditEvent } from '@/types';
import { formatDateTime } from '@/utils/formatting';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const EventsTimeline: React.FC = () => {
  const [auditLog, setAuditLog] = useState<AuditEvent[]>([]);
  const [filterEntity, setFilterEntity] = useState('');
  const [isLoadingLog, setIsLoadingLog] = useState(true);

  useEffect(() => {
    fetchAuditEvents();
  }, [filterEntity]);

  const fetchAuditEvents = async () => {
    setIsLoadingLog(true);
    try {
      const params: any = { limit: 100 };
      if (filterEntity) params.entity_type = filterEntity;
      
      const response = await eventService.fetchAll(params);
      setAuditLog(response.items);
    } catch (error) {
      console.error('Audit log fetch error:', error);
    } finally {
      setIsLoadingLog(false);
    }
  };

  if (isLoadingLog) return <LoadingSpinner />;

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Журнал аудиту подій
      </Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          select
          label="Фільтр за типом сутності"
          value={filterEntity}
          onChange={(e) => setFilterEntity(e.target.value)}
          sx={{ minWidth: 200 }}
          size="small"
          SelectProps={{ native: true }}
        >
          <option value="">Всі</option>
          <option value="drone">Дрони</option>
          <option value="flight">Польоти</option>
          <option value="transfer">Переміщення</option>
          <option value="writeoff">Списання</option>
        </TextField>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Тип події</TableCell>
              <TableCell>Сутність</TableCell>
              <TableCell>Користувач</TableCell>
              <TableCell>Час</TableCell>
              <TableCell>Хеш</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auditLog.map((event) => (
              <TableRow key={event.id} hover>
                <TableCell>#{event.id}</TableCell>
                <TableCell>{event.event_type}</TableCell>
                <TableCell>{event.entity_type} #{event.entity_id}</TableCell>
                <TableCell>Користувач #{event.user_id}</TableCell>
                <TableCell>{formatDateTime(event.timestamp)}</TableCell>
                <TableCell>
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'success.main' }}>
                    {event.current_hash.substring(0, 16)}...
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
