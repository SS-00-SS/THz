export interface OpticalComponent {
  id: string;
  name: string;
  role: string;
  description: string;
  x: number; // SVG coordinate X
  y: number; // SVG coordinate Y
  icon?: string;
}

export enum PulseState {
  IDLE = 'IDLE',
  FIRING = 'FIRING',
  DETECTED = 'DETECTED'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}