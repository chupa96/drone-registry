import React from 'react';
import { Typography, Paper, Box, Stack } from '@mui/material';
import { formatDateTime } from '@/utils/formatting';
import { AuditEvent } from '@/types';
import LockIcon from '@mui/icons-material/Lock';

interface EventTimelineDisplayProps {
  events: AuditEvent[];
  showHashChain?: boolean;
}

export const EventTimeline: React.FC<EventTimelineDisplayProps> = ({ 
  events, 
  showHashChain = false 
}) => {
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Stack spacing={2}>
      {sortedEvents.map((evt, idx) => (
        <Paper key={evt.id} elevation={2} sx={{ p: 2, position: 'relative', pl: 5 }}>
          <Box
            sx={{
              position: 'absolute',
              left: 12,
              top: 12,
              width: 32,
              height: 32,
              borderRadius: '50%',
              bgcolor: idx === 0 ? 'primary.main' : 'grey.400',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            {showHashChain && <LockIcon fontSize="small" />}
          </Box>
          <Typography variant="caption" color="text.secondary" display="block">
            {formatDateTime(evt.timestamp)}
          </Typography>
          <Typography variant="subtitle2" fontWeight="bold">
            {evt.event_type}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {evt.entity_type} #{evt.entity_id}
          </Typography>
          {evt.metadata && Object.keys(evt.metadata).length > 0 && (
            <Box sx={{ mt: 1 }}>
              {Object.entries(evt.metadata).map(([key, val]) => (
                <Typography key={key} variant="caption" display="block">
                  {key}: {JSON.stringify(val)}
                </Typography>
              ))}
            </Box>
          )}
          {showHashChain && (
            <Typography variant="caption" color="success.main" display="block" sx={{ mt: 1 }}>
              Hash: {evt.current_hash.substring(0, 16)}...
            </Typography>
          )}
        </Paper>
      ))}
    </Stack>
  );
};
