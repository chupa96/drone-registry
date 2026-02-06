import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Snackbar, Alert } from '@mui/material';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { DronesList } from '@/pages/Drones/DronesList';
import { DroneDetails } from '@/pages/Drones/DroneDetails';
import { DroneForm } from '@/pages/Drones/DroneForm';
import { FlightsList } from '@/pages/Flights/FlightsList';
import { FlightForm } from '@/pages/Flights/FlightForm';
import { InventoryList } from '@/pages/Inventory/InventoryList';
import { InventoryForm } from '@/pages/Inventory/InventoryForm';
import { TransfersList } from '@/pages/Transfers/TransfersList';
import { WriteoffsList } from '@/pages/Writeoffs/WriteoffsList';
import { AnalyticsDashboard } from '@/pages/Analytics/AnalyticsDashboard';
import { TacticalMap } from '@/pages/Map/TacticalMap';
import { EventsTimeline } from '@/pages/Audit/EventsTimeline';
import { FeatureFlags } from '@/pages/Admin/FeatureFlags';

const ukrainianMilitaryTheme = createTheme({
  palette: {
    primary: { main: '#0057B7' },
    secondary: { main: '#FFD700' },
    success: { main: '#4CAF50' },
    error: { main: '#D32F2F' },
    warning: { main: '#FF9800' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
});

const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="drones" element={<DronesList />} />
        <Route path="drones/:id" element={<DroneDetails />} />
        <Route path="drones/:id/edit" element={<DroneForm />} />
        <Route path="flights" element={<FlightsList />} />
        <Route path="flights/new" element={<FlightForm />} />
        <Route path="inventory" element={<InventoryList />} />
        <Route path="inventory/:id" element={<InventoryForm />} />
        <Route path="transfers" element={<TransfersList />} />
        <Route path="writeoffs" element={<WriteoffsList />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="map" element={<TacticalMap />} />
        <Route path="audit" element={<EventsTimeline />} />
        <Route path="admin" element={<ProtectedRoute requiredRole="admin"><FeatureFlags /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  const { loadUserFromStorage } = useAuthStore();
  const { notifications, removeNotification } = useNotificationStore();

  useEffect(() => {
    loadUserFromStorage();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider theme={ukrainianMilitaryTheme}>
        <CssBaseline />
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
        {notifications.map((notif) => (
          <Snackbar
            key={notif.id}
            open={true}
            autoHideDuration={notif.duration || 5000}
            onClose={() => removeNotification(notif.id)}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Alert severity={notif.severity} onClose={() => removeNotification(notif.id)}>
              {notif.message}
            </Alert>
          </Snackbar>
        ))}
      </ThemeProvider>
    </ErrorBoundary>
  );
};
