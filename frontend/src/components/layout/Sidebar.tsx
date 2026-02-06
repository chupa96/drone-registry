import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FlightIcon from '@mui/icons-material/Flight';
import InventoryIcon from '@mui/icons-material/Inventory';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import DeleteIcon from '@mui/icons-material/Delete';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import MapIcon from '@mui/icons-material/Map';
import SettingsIcon from '@mui/icons-material/Settings';
import HistoryIcon from '@mui/icons-material/History';
import AirplanemodeActiveIcon from '@mui/icons-material/AirplanemodeActive';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

const DRAWER_WIDTH = 260;

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactElement;
  permission?: string;
  role?: string;
}

const navigationConfig: NavItem[] = [
  { label: 'Панель керування', path: '/', icon: <DashboardIcon /> },
  { label: 'БПЛА', path: '/drones', icon: <FlightIcon /> },
  { label: 'Польоти', path: '/flights', icon: <AirplanemodeActiveIcon /> },
  { label: 'Інвентар', path: '/inventory', icon: <InventoryIcon /> },
  { label: 'Телеметрія', path: '/telemetry', icon: <TrendingUpIcon /> },
  { label: 'Переміщення', path: '/transfers', icon: <SwapHorizIcon /> },
  { label: 'Списання', path: '/writeoffs', icon: <DeleteIcon /> },
  { label: 'Аналітика', path: '/analytics', icon: <AnalyticsIcon /> },
  { label: 'Тактична карта', path: '/map', icon: <MapIcon /> },
  { label: 'Журнал подій', path: '/audit', icon: <HistoryIcon /> },
  { label: 'Адміністрування', path: '/admin', icon: <SettingsIcon />, role: 'admin' },
];

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuthStore();

  const canAccessItem = (item: NavItem): boolean => {
    if (item.permission && !currentUser?.permissions?.includes(item.permission)) {
      return false;
    }
    if (item.role && currentUser?.role !== item.role) {
      return false;
    }
    return true;
  };

  const filteredNav = navigationConfig.filter(canAccessItem);

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: '#f5f5f5',
          borderRight: '1px solid #e0e0e0',
          top: '64px',
        },
      }}
    >
      <Box sx={{ overflow: 'auto', mt: 2 }}>
        <List>
          {filteredNav.map((item) => (
            <ListItem
              button
              key={item.path}
              onClick={() => navigate(item.path)}
              selected={location.pathname === item.path}
              sx={{
                mx: 1,
                borderRadius: 1,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: '#1976d2',
                  color: 'white',
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                  '&:hover': {
                    bgcolor: '#1565c0',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 2 }} />
      </Box>
    </Drawer>
  );
};
