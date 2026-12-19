// Ranks equipment for a farmer's request. Every score is explained in `reasons`
// so the farmer can see why a provider appears where it does.
import { talukaOf } from './geo';
import { ACTIVE_BOOKING_STATUSES } from './constants';
import { daysBetween, rangesOverlap } from './dates';

// Estimated cost in rupees. Hourly rates assume 4 working hours per day (a stated assumption).
export function estimateCost(equipment, request) {
  const rate = Number(equipment.rateAmount) || 0;
  const days = daysBetween(request.startDate, request.endDate);
  if (equipment.rateUnit === 'acre') return Math.round(rate * Number(request.areaAcres));
  if (equipment.rateUnit === 'day') return Math.round(rate * days);
  return Math.round(rate * 4 * days);
}

export function rankProviders(request, equipmentList, bookings, users) {
  const candidates = equipmentList.filter((eq) => eq.services.includes(request.serviceType));
  const rates = candidates.map((eq) => Number(eq.rateAmount)).filter((r) => r > 0);
  const minRate = rates.length ? Math.min(...rates) : 0;

  const ranked = candidates.map((eq) => {
    const reasons = [];

    const booked = bookings.some(
      (b) =>
        b.equipmentId === eq.id &&
        ACTIVE_BOOKING_STATUSES.includes(b.status) &&
        rangesOverlap(b.startDate, b.endDate, request.startDate, request.endDate)
    );
    const blocked = (eq.unavailableDates || []).some(
      (d) => d >= request.startDate && d <= request.endDate
    );
    const available = !booked && !blocked;
    if (booked) reasons.push('Already booked on these dates');
    if (blocked) reasons.push('Owner has marked these dates unavailable');

    let score = 0;
    if (eq.villagesServed.includes(request.village)) {
      score += 40;
      reasons.push(`Serves ${request.village}`);
    } else if (talukaOf(eq.baseVillage) === talukaOf(request.village)) {
      score += 25;
      reasons.push('Based in the same taluka');
    } else {
      score += 5;
      reasons.push('Based in another taluka');
    }

    const rate = Number(eq.rateAmount) || 0;
    if (rate > 0 && minRate > 0) {
      const ratio = minRate / rate;
      score += Math.round(30 * ratio);
      if (ratio === 1) reasons.push('Lowest rate among matching providers');
    }

    const completed = bookings.filter(
      (b) => b.providerId === eq.ownerId && b.status === 'completed'
    ).length;
    score += Math.min(completed, 10) * 2;
    if (completed > 0) reasons.push(`${completed} completed job(s) on the platform`);

    const owner = users.find((u) => u.id === eq.ownerId);

    return {
      equipment: eq,
      providerName: owner?.name ?? 'Unknown provider',
      available,
      score: available ? score : 0,
      estimate: estimateCost(eq, request),
      reasons,
    };
  });

  return ranked.sort((a, b) => Number(b.available) - Number(a.available) || b.score - a.score);
}
