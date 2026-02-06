import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { telemetryService } from '@/api/telemetry';
import { TelemetryRecord } from '@/types';
import { formatDateTime, formatNumber } from '@/utils/formatting';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const TelemetryList: React.FC = () => {
  const [telemetryRecords, setTelemetryRecords] = useState<TelemetryRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    fetchTelemetryData();
  }, []);

  const fetchTelemetryData = async () => {
    setDataLoading(true);
    try {
      const response = await telemetryService.fetchAll({ limit: 100 });
      setTelemetryRecords(response.items);
    } catch (error) {
      console.error('Telemetry fetch error:', error);
    } finally {
      setDataLoading(false);
    }
  };

  if (dataLoading) return <LoadingSpinner />;

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Записи телеметрії
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>БПЛА</TableCell>
              <TableCell>Час</TableCell>
              <TableCell>Координати</TableCell>
              <TableCell>Висота (м)</TableCell>
              <TableCell>Швидкість (км/год)</TableCell>
              <TableCell>Батарея (%)</TableCell>
              <TableCell>Сигнал (%)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {telemetryRecords.map((record) => (
              <TableRow key={record.id} hover>
                <TableCell>#{record.id}</TableCell>
                <TableCell>БПЛА #{record.drone_id}</TableCell>
                <TableCell>{formatDateTime(record.timestamp)}</TableCell>
                <TableCell>
                  {formatNumber(record.position.latitude, 4)}, {formatNumber(record.position.longitude, 4)}
                </TableCell>
                <TableCell>{formatNumber(record.altitude, 0)}</TableCell>
                <TableCell>{formatNumber(record.speed, 1)}</TableCell>
                <TableCell>{formatNumber(record.battery_level, 0)}</TableCell>
                <TableCell>{formatNumber(record.signal_strength, 0)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
