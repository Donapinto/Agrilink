// Aggregations for the demand board, rate reference, and impact dashboard.
import { talukaOf } from './geo';
import { daysBetween } from './dates';
import { ACTIVE_BOOKING_STATUSES } from './constants';

export function demandByVillage(requests, serviceFilter) {
  const open = requests.filter(
    (r) => r.status === 'open' && (!serviceFilter || r.serviceType === serviceFilter)
  );
  const groups = new Map();
  for (const r of open) {
    const key = `${r.village}|${r.serviceType}`;
    if (!groups.has(key)) {
      groups.set(key, {
        village: r.village,
        taluka: talukaOf(r.village),
        serviceType: r.serviceType,
        requests: 0,
        totalAcres: 0,
        earliestStart: r.startDate,
      });
    }
    const g = groups.get(key);
    g.requests += 1;
    g.totalAcres = Math.round((g.totalAcres + Number(r.areaAcres)) * 10) / 10;
    if (r.startDate < g.earliestStart) g.earliestStart = r.startDate;
  }
  return [...groups.values()].sort((a, b) => b.requests - a.requests);
}

export function rateSummary(equipment, serviceFilter) {
  const groups = new Map();
  for (const eq of equipment) {
    const taluka = talukaOf(eq.baseVillage);
    for (const service of eq.services) {
      if (serviceFilter && service !== serviceFilter) continue;
      const key = `${service}|${eq.rateUnit}|${taluka}`;
      if (!groups.has(key)) {
        groups.set(key, { serviceType: service, rateUnit: eq.rateUnit, taluka, rates: [] });
      }
      groups.get(key).rates.push(Number(eq.rateAmount));
    }
  }
  return [...groups.values()]
    .map((g) => {
      const sum = g.rates.reduce((a, b) => a + b, 0);
      return {
        serviceType: g.serviceType,
        rateUnit: g.rateUnit,
        taluka: g.taluka,
        providers: g.rates.length,
        min: Math.min(...g.rates),
        max: Math.max(...g.rates),
        avg: Math.round(sum / g.rates.length),
      };
    })
    .sort((a, b) => a.serviceType.localeCompare(b.serviceType) || a.taluka.localeCompare(b.taluka));
}

export function impactMetrics(db) {
  const callsPerBooking = Number(process.env.AGRILINK_CALLS_PER_BOOKING) || 4;
  const completed = db.bookings.filter((b) => b.status === 'completed');
  const active = db.bookings.filter((b) => ACTIVE_BOOKING_STATUSES.includes(b.status));
  const idleDaysFilled = completed.reduce(
    (sum, b) => sum + daysBetween(b.startDate, b.endDate),
    0
  );
  const estimatedValue = completed.reduce((sum, b) => {
    const eq = db.equipment.find((e) => e.id === b.equipmentId);
    const req = db.requests.find((r) => r.id === b.requestId);
    if (!eq || !req) return sum;
    if (eq.rateUnit === 'acre') return sum + eq.rateAmount * Number(req.areaAcres);
    if (eq.rateUnit === 'day') return sum + eq.rateAmount * daysBetween(b.startDate, b.endDate);
    return sum + eq.rateAmount * 4 * daysBetween(b.startDate, b.endDate);
  }, 0);

  return {
    totalRequests: db.requests.length,
    openRequests: db.requests.filter((r) => r.status === 'open').length,
    activeBookings: active.length,
    completedBookings: completed.length,
    providersListed: new Set(db.equipment.map((e) => e.ownerId)).size,
    idleDaysFilled,
    estimatedValue: Math.round(estimatedValue),
    // Assumption, not a measurement. Set AGRILINK_CALLS_PER_BOOKING to change it.
    callsAvoidedEstimate: completed.length * callsPerBooking,
    callsPerBookingAssumption: callsPerBooking,
  };
}
