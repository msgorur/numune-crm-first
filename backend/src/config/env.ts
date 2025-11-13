import dotenv from 'dotenv';

export const loadEnv = () => {
  const result = dotenv.config();
  if (result.error) {
    throw result.error;
  }
};

export const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key];
  if (typeof value === 'undefined') {
    if (typeof fallback !== 'undefined') return fallback;
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
};
