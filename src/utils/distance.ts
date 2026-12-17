export const getDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return parseFloat(d.toFixed(1));
};

export const getTravelTime = (
  distanceKm: number,
  method: "walk" | "drive" = "walk"
): string => {
  if (method === "walk") {
    const mins = Math.max(1, Math.round(distanceKm * 12));
    return mins < 60 ? `${mins} min walk` : `${Math.floor(mins / 60)}h ${mins % 60}m walk`;
  } else {
    const mins = Math.max(2, Math.round(distanceKm * 3));
    return mins < 60 ? `${mins} min drive` : `${Math.floor(mins / 60)}h ${mins % 60}m drive`;
  }
};

export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
};
