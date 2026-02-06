import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, TextField, Button, Typography, Alert } from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import { useAuthStore } from '@/stores/authStore';

export const Login: React.FC = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const { login, isLoading, errorMessage } = useAuthStore();
  const navigate = useNavigate();

  const handleInputChange = (field: 'username' | 'password') => 
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setCredentials(prev => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(credentials.username, credentials.password);
      navigate('/');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1976d2 0%, #64b5f6 100%)',
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 420,
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <FlightIcon sx={{ fontSize: 60, color: '#1976d2', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Реєстр БПЛА ЗСУ
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Система обліку безпілотних літальних апаратів
          </Typography>
        </Box>

        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmitForm}>
          <TextField
            fullWidth
            label="Логін користувача"
            variant="outlined"
            value={credentials.username}
            onChange={handleInputChange('username')}
            sx={{ mb: 2 }}
            autoComplete="username"
            disabled={isLoading}
          />
          <TextField
            fullWidth
            label="Пароль"
            type="password"
            variant="outlined"
            value={credentials.password}
            onChange={handleInputChange('password')}
            sx={{ mb: 3 }}
            autoComplete="current-password"
            disabled={isLoading}
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            disabled={isLoading || !credentials.username || !credentials.password}
          >
            {isLoading ? 'Вхід...' : 'Увійти'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
};
