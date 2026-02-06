import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button } from '@mui/material';
import { telemetryService } from '@/api/telemetry';
import { useNotificationStore } from '@/stores/notificationStore';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export const TelemetryUpload: React.FC = () => {
  const { showSuccess, showError } = useNotificationStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [droneIdentifier, setDroneIdentifier] = useState('');
  const [uploadInProgress, setUploadInProgress] = useState(false);

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const executeUpload = async () => {
    if (!selectedFile || !droneIdentifier) {
      showError('Виберіть файл та вкажіть ID дрона');
      return;
    }

    setUploadInProgress(true);
    try {
      await telemetryService.upload(selectedFile, Number(droneIdentifier));
      showSuccess('Телеметрію успішно завантажено');
      setSelectedFile(null);
      setDroneIdentifier('');
    } catch (error) {
      showError('Помилка завантаження телеметрії');
    } finally {
      setUploadInProgress(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Завантаження телеметрії
      </Typography>

      <Paper sx={{ p: 4, mt: 3, maxWidth: 600 }}>
        <TextField
          fullWidth
          label="ID БПЛА"
          type="number"
          value={droneIdentifier}
          onChange={(e) => setDroneIdentifier(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Button
          variant="outlined"
          component="label"
          fullWidth
          sx={{ mb: 3 }}
        >
          {selectedFile ? selectedFile.name : 'Вибрати файл'}
          <input type="file" hidden onChange={handleFileSelection} accept=".csv,.json" />
        </Button>

        <Button
          fullWidth
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={executeUpload}
          disabled={uploadInProgress || !selectedFile || !droneIdentifier}
        >
          {uploadInProgress ? 'Завантаження...' : 'Завантажити телеметрію'}
        </Button>
      </Paper>
    </Box>
  );
};
