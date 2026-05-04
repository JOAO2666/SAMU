import { Geolocation, Position } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

export const getCurrentLocation = async (): Promise<[number, number]> => {
  if (!Capacitor.isNativePlatform()) {
    // Fallback Web implementation if needed, but Capacitor Geolocation handles web too
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve([pos.coords.latitude, pos.coords.longitude]),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    });
  }

  try {
    const permissions = await Geolocation.checkPermissions();
    if (permissions.location !== 'granted') {
      const request = await Geolocation.requestPermissions();
      if (request.location !== 'granted') {
        throw new Error('Permissão de localização negada');
      }
    }

    const position: Position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    });

    return [position.coords.latitude, position.coords.longitude];
  } catch (error) {
    console.error("Erro ao obter localização Capacitor:", error);
    throw error;
  }
};
