import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingDisplayProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingDisplayProps> = ({ 
  message = 'Завантаження...', 
  fullScreen = false 
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: fullScreen ? '100vh' : '200px',
        gap: 2,
      }}
    >
      <CircularProgress size={50} />
      {message && <Typography color="text.secondary">{message}</Typography>}
    </Box>
  );
};
