import { Ambulance, RouteData } from '../types';

/**
 * Service to handle ambulance logistics and simulation for Juazeiro area.
 */

const OSRM_API = 'https://router.project-osrm.org/route/v1/driving';

export async function getRoute(start: [number, number], end: [number, number]): Promise<RouteData> {
  try {
    const response = await fetch(`${OSRM_API}/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`);
    const data = await response.json();

    if (data.code !== 'Ok') throw new Error('Falha ao calcular rota');

    const route = data.routes[0];
    return {
      distance: route.distance / 1000,
      duration: route.duration / 60,
      coordinates: route.geometry.coordinates.map((c: any) => [c[1], c[0]])
    };
  } catch (error) {
    console.error('Routing error:', error);
    // Fallback simple line
    return {
      distance: 5,
      duration: 10,
      coordinates: [start, end]
    };
  }
}

export function generateMockAmbulances(center: [number, number]): Ambulance[] {
  const types: ('USA' | 'USB')[] = ['USA', 'USB'];
  const drivers = [
    { name: 'Dr. Lucas Silva', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80', rating: 4.9 },
    { name: 'Enf. Márcia Santos', photo: 'https://images.unsplash.com/photo-1559839734-2b71f1e3c770?auto=format&fit=crop&w=150&q=80', rating: 4.8 },
    { name: 'Soc. Roberto Pena', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=150&q=80', rating: 5.0 },
  ];

  return Array.from({ length: 6 }).map((_, i) => ({
    id: `amb-${i}`,
    plate: `SAMU-${Math.floor(Math.random() * 9000) + 1000}`,
    type: types[i % 2],
    location: {
      latitude: center[0] + (Math.random() - 0.5) * 0.05,
      longitude: center[1] + (Math.random() - 0.5) * 0.05
    },
    status: 'available',
    heading: Math.random() * 360,
    driver: drivers[i % drivers.length]
  }));
}
