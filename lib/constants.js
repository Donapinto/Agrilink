// Shared constants for AgriLink. Rates in the seed data are sample values, not market data.

export const SERVICES = [
  { id: 'land_prep', label: 'Tractor land preparation' },
  { id: 'sowing', label: 'Sowing' },
  { id: 'spraying_sprayer', label: 'Sprayer spraying' },
  { id: 'spraying_drone', label: 'Drone spraying' },
  { id: 'harvesting', label: 'Harvesting' },
  { id: 'post_harvest', label: 'Post-harvest transport' },
];

export const RATE_UNITS = [
  { id: 'acre', label: 'per acre' },
  { id: 'hour', label: 'per hour' },
  { id: 'day', label: 'per day' },
];

export const CROPS = [
  'sugarcane', 'grapes', 'onion', 'wheat', 'cotton', 'jowar', 'soybean', 'tur', 'other',
];

export const REQUEST_STATUS = {
  open: { label: 'Open', tone: 'blue' },
  matched: { label: 'Matched', tone: 'amber' },
  completed: { label: 'Completed', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'gray' },
};

export const BOOKING_STATUS = {
  requested: { label: 'Awaiting confirmation', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'blue' },
  in_progress: { label: 'In progress', tone: 'blue' },
  completed: { label: 'Completed', tone: 'green' },
  declined: { label: 'Declined', tone: 'gray' },
  cancelled: { label: 'Cancelled', tone: 'gray' },
};

// Allowed booking transitions, keyed by current status.
// Each entry lists who may make the move: 'provider' or 'farmer'.
export const BOOKING_TRANSITIONS = {
  requested: { confirmed: ['provider'], declined: ['provider'], cancelled: ['farmer'] },
  confirmed: { in_progress: ['provider'], cancelled: ['farmer', 'provider'] },
  in_progress: { completed: ['provider'] },
};

export const ACTIVE_BOOKING_STATUSES = ['requested', 'confirmed', 'in_progress'];

export const serviceLabel = (id) => SERVICES.find((s) => s.id === id)?.label ?? id;
export const rateUnitLabel = (id) => RATE_UNITS.find((u) => u.id === id)?.label ?? id;
