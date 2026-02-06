import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

const SIDEBAR_WIDTH = 260;

export const AppLayout: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Header />
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            marginLeft: `${SIDEBAR_WIDTH}px`,
            overflow: 'auto',
            bgcolor: '#fafafa',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};
