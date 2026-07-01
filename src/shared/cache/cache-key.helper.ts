import { createHash } from 'crypto';

export function buildVehiclesListCacheKey(query: object): string {
  const hash = createHash('sha1')
    .update(JSON.stringify(sortObject(query)))
    .digest('hex');

  return `vehicles:list:${hash}`;
}

export function buildVehicleItemCacheKey(vehicleId: string): string {
  return `vehicles:item:${vehicleId}`;
}

function sortObject(value: object): object {
  return Object.keys(value)
    .sort()
    .reduce<Record<string, unknown>>((accumulator, key) => {
      accumulator[key] = (value as Record<string, unknown>)[key];
      return accumulator;
    }, {});
}
