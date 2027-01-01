export function summarizeUnitFleet(unit) {
  const vehicles = Array.isArray(unit?.vehicles) ? unit.vehicles : [];
  return {
    count: vehicles.length,
    plates: vehicles.map((vehicle) => vehicle.plate).filter(Boolean),
    maintenanceCount: vehicles.filter((vehicle) => Number(vehicle.maintenance)).length,
  };
}
