import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';

interface ConfirmationDialogProps {
  isVisible: boolean;
  titleText: string;
  messageText: string;
  onConfirmAction: () => void;
  onCancelAction: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmationDialogProps> = ({
  isVisible,
  titleText,
  messageText,
  onConfirmAction,
  onCancelAction,
  confirmLabel = 'Підтвердити',
  cancelLabel = 'Скасувати',
  isDangerous = false,
}) => {
  return (
    <Dialog open={isVisible} onClose={onCancelAction} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {isDangerous && <WarningIcon color="error" />}
        {titleText}
      </DialogTitle>
      <DialogContent>
        <Typography>{messageText}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancelAction} color="inherit">
          {cancelLabel}
        </Button>
        <Button 
          onClick={onConfirmAction} 
          variant="contained" 
          color={isDangerous ? 'error' : 'primary'}
          autoFocus
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
