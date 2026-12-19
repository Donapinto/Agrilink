import { SERVICES, RATE_UNITS } from './constants';
import { villageNames } from './geo';

// Returns an object of field -> message. An empty object means the input is valid.
export function validateRequest(input) {
  const errors = {};
  if (!SERVICES.some((s) => s.id === input.serviceType)) errors.serviceType = 'Choose a service.';
  if (!villageNames().includes(input.village)) errors.village = 'Choose a village from the list.';
  const area = Number(input.areaAcres);
  if (!(area > 0)) errors.areaAcres = 'Enter a plot size greater than zero.';
  if (area > 500) errors.areaAcres = 'For plots above 500 acres, contact your FPC coordinator.';
  if (!input.startDate) errors.startDate = 'Choose a start date.';
  if (!input.endDate) errors.endDate = 'Choose an end date.';
  if (input.startDate && input.endDate && input.endDate < input.startDate) {
    errors.endDate = 'End date must be on or after the start date.';
  }
  return errors;
}

export function validateEquipment(input) {
  const errors = {};
  if (!input.name || input.name.trim().length < 3) errors.name = 'Enter a name of at least 3 characters.';
  if (!Array.isArray(input.services) || input.services.length === 0) errors.services = 'Choose at least one service.';
  if (!RATE_UNITS.some((u) => u.id === input.rateUnit)) errors.rateUnit = 'Choose a rate unit.';
  if (!(Number(input.rateAmount) > 0)) errors.rateAmount = 'Enter a rate greater than zero.';
  if (!villageNames().includes(input.baseVillage)) errors.baseVillage = 'Choose a base village.';
  if (!Array.isArray(input.villagesServed) || input.villagesServed.length === 0) {
    errors.villagesServed = 'Choose at least one village you serve.';
  }
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
