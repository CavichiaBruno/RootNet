/**
 * Converts GPS coordinates to a readable location name via Nominatim.
 * Falls back gracefully if the service is unavailable.
 */
async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'RootNet/1.0 (hackathon@rootnet.app)',
        Accept: 'application/json',
      },
    });

    if (!response.ok) throw new Error(`Nominatim error: ${response.status}`);

    const data = await response.json();
    const addr = data.address || {};

    return {
      city: addr.city || addr.town || addr.county || addr.state || 'Unknown location',
      state: addr.state || null,
      country: addr.country || 'Unknown',
      display_name: data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    };
  } catch {
    return {
      city: 'Unknown location',
      state: null,
      country: 'Unknown',
      display_name: `${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}`,
    };
  }
}

export { reverseGeocode };
