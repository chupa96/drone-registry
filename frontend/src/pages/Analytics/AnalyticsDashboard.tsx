import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid } from '@mui/material';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsService } from '@/api/analytics';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

const MILITARY_COLORS = ['#0057B7', '#FFD700', '#4CAF50', '#FF9800', '#F44336'];

export const AnalyticsDashboard: React.FC = () => {
  const [loadingState, setLoadingState] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoadingState(true);
    try {
      await Promise.all([
        analyticsService.getStatistics(),
        analyticsService.getFlightTrends({ period: '30days' }),
      ]);
    } catch (error) {
      console.error('Analytics fetch error:', error);
    } finally {
      setLoadingState(false);
    }
  };

  if (loadingState) return <LoadingSpinner />;

  const categoryDistribution = [
    { category: 'Розвідка', count: Math.floor(Math.random() * 50) + 20 },
    { category: 'Ударні', count: Math.floor(Math.random() * 30) + 10 },
    { category: 'Камікадзе', count: Math.floor(Math.random() * 40) + 15 },
    { category: 'РЕБ', count: Math.floor(Math.random() * 20) + 5 },
  ];

  const flightActivityData = Array.from({ length: 7 }, (_, i) => ({
    day: `День ${i + 1}`,
    flights: Math.floor(Math.random() * 30) + 10,
    hours: Math.floor(Math.random() * 120) + 30,
  }));

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Аналітика та звіти
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Активність польотів (7 днів)</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={flightActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="flights" stroke="#0057B7" strokeWidth={2} name="Польоти" />
                <Line type="monotone" dataKey="hours" stroke="#FFD700" strokeWidth={2} name="Години" />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Розподіл за категоріями</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.category}: ${entry.count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {categoryDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={MILITARY_COLORS[index % MILITARY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Статистика використання за тижнями</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { week: 'Тиждень 1', reconnaissance: 45, strike: 20, other: 15 },
                { week: 'Тиждень 2', reconnaissance: 52, strike: 25, other: 18 },
                { week: 'Тиждень 3', reconnaissance: 48, strike: 30, other: 20 },
                { week: 'Тиждень 4', reconnaissance: 55, strike: 28, other: 22 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="reconnaissance" fill="#0057B7" name="Розвідка" />
                <Bar dataKey="strike" fill="#FFD700" name="Ударні" />
                <Bar dataKey="other" fill="#4CAF50" name="Інші" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
