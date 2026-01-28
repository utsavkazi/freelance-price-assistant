
export enum ProjectType {
  SIMPLE_WEBSITE = 'Simple Website',
  WEB_APP = 'Web App',
  BACKEND = 'Backend / API',
  AUTOMATION = 'Automation / Script'
}

export enum Complexity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum Deadline {
  NORMAL = 'Normal',
  TIGHT = 'Tight',
  URGENT = 'Urgent'
}

export enum ClientRisk {
  CLEAR = 'Clear requirements',
  SOMEWHAT_UNCLEAR = 'Somewhat unclear',
  VERY_UNCLEAR = 'Very unclear'
}

export type PricingMode = 'fixed' | 'hourly';

export interface AppConfig {
  currency: string;
  defaultTheme: 'light' | 'dark';
  defaultHourlyRate: number;
  hourlyMultiplier: number; // Conversion factor: 1 score point = X hours
  scoring: {
    projectType: Record<string, number>;
    features: Array<{ max: number; points: number }>;
    complexity: Record<string, number>;
    deadline: Record<string, number>;
    risk: Record<string, number>;
  };
  priceBrackets: Array<{ min: number; max: number; price: number }>;
  modifiers: {
    urgentPercentage: number;
    unclearPercentage: number;
    maintenanceFlat: number;
  };
}

export interface CalculationResult {
  scores: {
    type: number;
    features: number;
    complexity: number;
    deadline: number;
    risk: number;
  };
  totalScore: number;
  estimatedHours: number;
  basePrice: number;
  modifiersApplied: Array<{ label: string; amount: number; calculation: string }>;
  finalPrice: number;
  mode: PricingMode;
  appliedRate?: number;
}
