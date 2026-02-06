import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsService } from '@/api/analytics';
import { StatisticsOverview } from '@/types';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import FlightIcon from '@mui/icons-material/Flight';
import BuildIcon from '@mui/icons-material/Build';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

const CHART_COLORS = ['#1976d2', '#2196f3', '#4caf50', '#ff9800', '#f44336'];

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<StatisticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const data = await analyticsService.getStatistics();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const metricCards = [
    { label: 'Усього БПЛА', value: stats?.total_drones || 0, icon: <FlightIcon />, color: '#1976d2' },
    { label: 'Оперативні', value: stats?.operational_drones || 0, icon: <CheckCircleIcon />, color: '#4caf50' },
    { label: 'На обслуговуванні', value: stats?.drones_in_maintenance || 0, icon: <BuildIcon />, color: '#ff9800' },
    { label: 'Всього польотів', value: stats?.total_flights || 0, icon: <TrendingUpIcon />, color: '#2196f3' },
  ];

  const statusDistribution = [
    { name: 'Оперативні', value: stats?.operational_drones || 0 },
    { name: 'Обслуговування', value: stats?.drones_in_maintenance || 0 },
    { name: 'Інші', value: (stats?.total_drones || 0) - (stats?.operational_drones || 0) - (stats?.drones_in_maintenance || 0) },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Панель керування
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        {metricCards.map((card, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ bgcolor: card.color, color: 'white', p: 1.5, borderRadius: 1 }}>
                {card.icon}
              </Box>
              <Box>
                <Typography variant="h4" fontWeight="bold">{card.value}</Typography>
                <Typography variant="body2" color="text.secondary">{card.label}</Typography>
              </Box>
            </Paper>
          </Grid>
        ))}

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Статистика польотів</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[{ name: 'Місяць', польоти: stats?.total_flights || 0, години: stats?.total_flight_hours || 0 }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="польоти" fill="#1976d2" />
                <Bar dataKey="години" fill="#4caf50" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Розподіл статусів</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
