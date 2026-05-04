export type EmergencyType = 'clinical' | 'trauma' | 'obstetric' | 'psychiatric';
export type AgeRange = 'child' | 'adult' | 'elderly';
export type EmergencyStatus = 'pending' | 'dispatched' | 'at_scene' | 'transporting' | 'completed' | 'cancelled';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface TriageData {
  type: EmergencyType;
  consciousness: boolean;
  breathing: boolean;
  ageRange: AgeRange;
  description: string;
}

export interface EmergencyRequest {
  id?: string;
  userId: string;
  ambulanceId?: string;
  location: LocationData;
  triage: TriageData;
  status: EmergencyStatus;
  createdAt: any; // ServerTimestamp
  updatedAt: any; // ServerTimestamp
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  phone?: string;
  emergencyContact?: string;
  age?: number;
  weight?: number;
  healthConditions?: string;
  bloodType?: string;
  susCardURL?: string;
}

export interface Ambulance {
  id: string;
  plate: string;
  type: 'USA' | 'USB'; // Unidade de Suporte Avançado / Básico
  location: {
    latitude: number;
    longitude: number;
  };
  status: 'available' | 'busy' | 'offline';
  heading?: number;
  driver?: {
    name: string;
    photo: string;
    rating: number;
  };
}

export interface RouteData {
  distance: number; // km
  duration: number; // minutes
  coordinates: [number, number][];
}

