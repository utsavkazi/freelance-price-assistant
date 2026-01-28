
import { AppConfig } from './types';

export const CONFIG: AppConfig = {
  currency: 'USD',
  defaultTheme: 'light',
  defaultHourlyRate: 50,
  hourlyMultiplier: 0.8, // 1 score point ≈ 48 minutes of work
  scoring: {
    projectType: {
      'Simple Website': 10,
      'Web App': 20,
      'Backend / API': 15,
      'Automation / Script': 12,
    },
    features: [
      { max: 3, points: 5 },
      { max: 7, points: 10 },
      { max: Infinity, points: 15 },
    ],
    complexity: {
      'Low': 5,
      'Medium': 10,
      'High': 20,
    },
    deadline: {
      'Normal': 0,
      'Tight': 5,
      'Urgent': 10,
    },
    risk: {
      'Clear requirements': 0,
      'Somewhat unclear': 5,
      'Very unclear': 10,
    },
  },
  priceBrackets: [
    { min: 0, max: 20, price: 200 },
    { min: 21, max: 35, price: 400 },
    { min: 36, max: 50, price: 700 },
    { min: 51, max: 70, price: 1000 },
    { min: 71, max: Infinity, price: 1500 },
  ],
  modifiers: {
    urgentPercentage: 0.20,
    unclearPercentage: 0.15,
    maintenanceFlat: 50,
  }
};
