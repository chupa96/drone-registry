import { FormValidationError } from '@/types';

export const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email обов\'язковий';
  if (!emailRegex.test(email)) return 'Невірний формат email';
  return null;
};

export const validateRequired = (value: any, fieldName: string): string | null => {
  if (value === null || value === undefined || value === '') {
    return `${fieldName} обов'язкове поле`;
  }
  return null;
};

export const validateSerialNumber = (serial: string): string | null => {
  if (!serial) return 'Серійний номер обов\'язковий';
  if (serial.length < 5) return 'Серійний номер занадто короткий';
  return null;
};

export const validateCoordinate = (value: number, type: 'lat' | 'lon'): string | null => {
  if (type === 'lat') {
    if (value < -90 || value > 90) return 'Широта має бути між -90 та 90';
  } else {
    if (value < -180 || value > 180) return 'Довгота має бути між -180 та 180';
  }
  return null;
};

export const validatePositiveNumber = (value: number, fieldName: string): string | null => {
  if (value < 0) return `${fieldName} має бути позитивним`;
  return null;
};

export const collectFormErrors = (validations: Array<string | null>): FormValidationError[] => {
  return validations
    .map((error, index) => error ? { field: `field_${index}`, message: error } : null)
    .filter((e): e is FormValidationError => e !== null);
};
