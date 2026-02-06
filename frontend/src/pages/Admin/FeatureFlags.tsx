import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Switch } from '@mui/material';
import { adminService } from '@/api/admin';
import { FeatureToggle } from '@/types';
import { useNotificationStore } from '@/stores/notificationStore';

export const FeatureFlags: React.FC = () => {
  const [featureToggles, setFeatureToggles] = useState<FeatureToggle[]>([]);
  const { showSuccess, showError } = useNotificationStore();

  useEffect(() => {
    loadFeatureFlags();
  }, []);

  const loadFeatureFlags = async () => {
    try {
      const flags = await adminService.getFeatureFlags();
      setFeatureToggles(flags);
    } catch (error) {
      showError('Помилка завантаження прапорців');
    }
  };

  const toggleFeatureState = async (featureId: number, currentState: boolean) => {
    try {
      await adminService.toggleFeature(featureId, !currentState);
      showSuccess('Прапорець оновлено');
      await loadFeatureFlags();
    } catch (error) {
      showError('Помилка зміни стану');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Керування функціональністю
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Назва функції</TableCell>
              <TableCell>Опис</TableCell>
              <TableCell align="right">Статус</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {featureToggles.map((feature) => (
              <TableRow key={feature.id}>
                <TableCell>
                  <Typography fontWeight="bold">{feature.feature_name}</Typography>
                </TableCell>
                <TableCell>{feature.description || '—'}</TableCell>
                <TableCell align="right">
                  <Switch
                    checked={feature.is_enabled}
                    onChange={() => toggleFeatureState(feature.id, feature.is_enabled)}
                    color="primary"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
