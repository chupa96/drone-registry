import React from 'react';
import { Chip } from '@mui/material';
import { 
  DRONE_STATUS_COLORS, 
  DRONE_STATUS_LABELS,
  MISSION_STATUS_COLORS,
  MISSION_STATUS_LABELS,
  TRANSFER_STATUS_COLORS,
  TRANSFER_STATUS_LABELS,
  WRITEOFF_STATUS_COLORS,
  WRITEOFF_STATUS_LABELS,
  CONDITION_COLORS,
  CONDITION_LABELS,
} from '@/utils/constants';
import type { DroneStatus, MissionStatus, TransferStatus, WriteOffStatus, ItemCondition } from '@/types';

interface StatusIndicatorProps {
  type: 'drone' | 'mission' | 'transfer' | 'writeoff' | 'condition';
  value: DroneStatus | MissionStatus | TransferStatus | WriteOffStatus | ItemCondition;
  size?: 'small' | 'medium';
}

const getColorMapping = (type: string) => {
  switch (type) {
    case 'drone': return { colors: DRONE_STATUS_COLORS, labels: DRONE_STATUS_LABELS };
    case 'mission': return { colors: MISSION_STATUS_COLORS, labels: MISSION_STATUS_LABELS };
    case 'transfer': return { colors: TRANSFER_STATUS_COLORS, labels: TRANSFER_STATUS_LABELS };
    case 'writeoff': return { colors: WRITEOFF_STATUS_COLORS, labels: WRITEOFF_STATUS_LABELS };
    case 'condition': return { colors: CONDITION_COLORS, labels: CONDITION_LABELS };
    default: return { colors: {}, labels: {} };
  }
};

export const StatusChip: React.FC<StatusIndicatorProps> = ({ type, value, size = 'small' }) => {
  const { colors, labels } = getColorMapping(type);
  const bgColor = colors[value as keyof typeof colors] || '#9e9e9e';
  const labelText = labels[value as keyof typeof labels] || value;

  return (
    <Chip
      label={labelText}
      size={size}
      sx={{
        backgroundColor: bgColor,
        color: '#ffffff',
        fontWeight: 600,
        borderRadius: '4px',
      }}
    />
  );
};
