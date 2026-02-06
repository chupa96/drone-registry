import { DroneStatus, DroneCategory, MissionStatus, TransferStatus, WriteOffStatus, ItemCondition } from '@/types';

export const DRONE_STATUS_COLORS: Record<DroneStatus, string> = {
  operational: '#4caf50',
  maintenance: '#ff9800',
  damaged: '#f44336',
  destroyed: '#9e9e9e',
  transferred: '#2196f3',
  written_off: '#616161',
};

export const DRONE_STATUS_LABELS: Record<DroneStatus, string> = {
  operational: 'Оперативний',
  maintenance: 'На обслуговуванні',
  damaged: 'Пошкоджений',
  destroyed: 'Знищений',
  transferred: 'Переміщується',
  written_off: 'Списаний',
};

export const DRONE_CATEGORY_LABELS: Record<DroneCategory, string> = {
  reconnaissance: 'Розвідка',
  strike: 'Ударний',
  kamikaze: 'Камікадзе',
  transport: 'Транспортний',
  electronic_warfare: 'РЕБ',
};

export const MISSION_STATUS_COLORS: Record<MissionStatus, string> = {
  planned: '#9c27b0',
  in_progress: '#2196f3',
  completed: '#4caf50',
  aborted: '#ff9800',
  failed: '#f44336',
};

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  planned: 'Заплановано',
  in_progress: 'Виконується',
  completed: 'Завершено',
  aborted: 'Перервано',
  failed: 'Провалено',
};

export const TRANSFER_STATUS_COLORS: Record<TransferStatus, string> = {
  pending: '#ff9800',
  approved: '#4caf50',
  rejected: '#f44336',
  completed: '#2196f3',
  cancelled: '#9e9e9e',
};

export const TRANSFER_STATUS_LABELS: Record<TransferStatus, string> = {
  pending: 'Очікує',
  approved: 'Затверджено',
  rejected: 'Відхилено',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};

export const WRITEOFF_STATUS_COLORS: Record<WriteOffStatus, string> = {
  pending: '#ff9800',
  approved: '#4caf50',
  rejected: '#f44336',
};

export const WRITEOFF_STATUS_LABELS: Record<WriteOffStatus, string> = {
  pending: 'Очікує',
  approved: 'Затверджено',
  rejected: 'Відхилено',
};

export const CONDITION_COLORS: Record<ItemCondition, string> = {
  new: '#4caf50',
  good: '#8bc34a',
  fair: '#ff9800',
  poor: '#f44336',
  unusable: '#9e9e9e',
};

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  new: 'Новий',
  good: 'Добрий',
  fair: 'Задовільний',
  poor: 'Поганий',
  unusable: 'Непридатний',
};

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const API_VERSION = '/api/v1';
export const FULL_API_URL = `${API_BASE_URL}${API_VERSION}`;

export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
};

export const DATE_FORMAT = 'dd.MM.yyyy HH:mm';
export const DATE_ONLY_FORMAT = 'dd.MM.yyyy';
