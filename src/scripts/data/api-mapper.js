import Map from '../utils/map';

export async function reportMapper(report) {
  // Gunakan lat/lon kalau location belum ada
  const latitude = report?.location?.latitude ?? report.lat;
  const longitude = report?.location?.longitude ?? report.lon;

  // Dapatkan nama tempat (kalau Map.getPlaceNameByCoordinate butuh koordinat valid)
  let placeName = '';
  if (latitude && longitude) {
    try {
      placeName = await Map.getPlaceNameByCoordinate(latitude, longitude);
    } catch (e) {
      console.error('Gagal mendapatkan nama tempat:', e);
    }
  }

  return {
    ...report,
    location: {
      latitude,
      longitude,
      placeName,
    },
  };
}
