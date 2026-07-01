import { DomainEvent } from '../../../shared/messaging/domain-event.interface';
import { Vehicle } from '../entities/vehicle.entity';

export const VEHICLE_CREATED_EVENT = 'vehicle.created';
export const VEHICLE_UPDATED_EVENT = 'vehicle.updated';
export const VEHICLE_DELETED_EVENT = 'vehicle.deleted';

export interface VehicleEventPayload extends Record<string, unknown> {
  vehicleId: string;
  modelId?: string;
  licensePlate?: string;
  actorId?: string;
}

export function createVehicleCreatedEvent(
  vehicle: Vehicle,
  actorId: string,
): DomainEvent<VehicleEventPayload> {
  return createVehicleEvent(VEHICLE_CREATED_EVENT, {
    vehicleId: vehicle.id,
    modelId: vehicle.modelId,
    licensePlate: vehicle.licensePlate,
    actorId,
  });
}

export function createVehicleUpdatedEvent(
  vehicle: Vehicle,
  actorId?: string,
): DomainEvent<VehicleEventPayload> {
  return createVehicleEvent(VEHICLE_UPDATED_EVENT, {
    vehicleId: vehicle.id,
    modelId: vehicle.modelId,
    licensePlate: vehicle.licensePlate,
    actorId,
  });
}

export function createVehicleDeletedEvent(
  vehicle: Vehicle,
  actorId?: string,
): DomainEvent<VehicleEventPayload> {
  return createVehicleEvent(VEHICLE_DELETED_EVENT, {
    vehicleId: vehicle.id,
    modelId: vehicle.modelId,
    licensePlate: vehicle.licensePlate,
    actorId,
  });
}

function createVehicleEvent(
  name: string,
  payload: VehicleEventPayload,
): DomainEvent<VehicleEventPayload> {
  return {
    name,
    payload,
    occurredAt: new Date(),
    version: 1,
  };
}
