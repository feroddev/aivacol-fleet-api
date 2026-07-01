import { ConflictException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RedisCacheService } from '../../shared/cache/redis-cache.service';
import type { DomainEvent } from '../../shared/messaging/domain-event.interface';
import type { EventPublisher } from '../../shared/messaging/event-publisher.interface';
import { Model } from '../models/entities/model.entity';
import { Vehicle } from './entities/vehicle.entity';
import {
  VEHICLE_CREATED_EVENT,
  VEHICLE_DELETED_EVENT,
  VEHICLE_UPDATED_EVENT,
} from './events/vehicle-events';
import { VehiclesService } from './vehicles.service';

type MockRepository<T extends object> = jest.Mocked<
  Pick<
    Repository<T>,
    'create' | 'save' | 'findOne' | 'softDelete' | 'createQueryBuilder'
  >
>;
type PublishMock = jest.Mock<
  Promise<void>,
  [DomainEvent<Record<string, unknown>>]
>;
type EventPublisherMock = {
  publish: PublishMock;
};

function createRepositoryMock<T extends object>(): MockRepository<T> {
  return {
    create: jest.fn((value: T) => value),
    save: jest.fn((value: T) => Promise.resolve(value)),
    findOne: jest.fn(),
    softDelete: jest.fn(),
    createQueryBuilder: jest.fn(),
  } as unknown as MockRepository<T>;
}

function createQueryBuilderMock() {
  const queryBuilder = {
    leftJoinAndSelect: jest.fn(),
    orderBy: jest.fn(),
    skip: jest.fn(),
    take: jest.fn(),
    andWhere: jest.fn(),
    getManyAndCount: jest.fn(),
  };

  Object.values(queryBuilder).forEach((mock) => {
    mock.mockReturnValue(queryBuilder);
  });

  return queryBuilder;
}

function expectLastPublishedVehicleEvent(
  eventPublisher: EventPublisherMock,
  eventName: string,
  expectedPayload: Record<string, unknown>,
) {
  const publishedEvent = eventPublisher.publish.mock.calls.at(-1)?.[0];

  expect(publishedEvent?.name).toBe(eventName);
  expect(publishedEvent?.payload).toEqual(
    expect.objectContaining(expectedPayload),
  );
}

describe('VehiclesService', () => {
  let service: VehiclesService;
  let vehiclesRepository: MockRepository<Vehicle>;
  let modelsRepository: MockRepository<Model>;
  let cacheService: jest.Mocked<
    Pick<RedisCacheService, 'get' | 'set' | 'delete' | 'deleteByPattern'>
  >;
  let eventPublisher: EventPublisherMock;

  beforeEach(() => {
    vehiclesRepository = createRepositoryMock<Vehicle>();
    modelsRepository = createRepositoryMock<Model>();
    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      deleteByPattern: jest.fn(),
    };
    const publish = jest.fn((event: DomainEvent<Record<string, unknown>>) => {
      void event;
      return Promise.resolve();
    });
    eventPublisher = { publish };

    service = new VehiclesService(
      vehiclesRepository as Repository<Vehicle>,
      modelsRepository as Repository<Model>,
      cacheService as RedisCacheService,
      eventPublisher as EventPublisher,
    );
  });

  it('should cache vehicle list results after reading from repository', async () => {
    const queryBuilder = createQueryBuilderMock();
    queryBuilder.getManyAndCount.mockResolvedValue([[{ id: 'vehicle-id' }], 1]);
    vehiclesRepository.createQueryBuilder.mockReturnValue(
      queryBuilder as never,
    );
    cacheService.get.mockResolvedValue(null);

    const result = await service.findAll({ page: 1, limit: 10 });

    expect(result.total).toBe(1);
    expect(cacheService.set).toHaveBeenCalledWith(expect.any(String), result);
  });

  it('should return cached vehicle list without querying repository', async () => {
    const cachedResult = { data: [], page: 1, limit: 10, total: 0 };
    cacheService.get.mockResolvedValue(cachedResult);

    await expect(service.findAll({ page: 1, limit: 10 })).resolves.toBe(
      cachedResult,
    );
    expect(vehiclesRepository.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('should reject duplicated license plates', async () => {
    modelsRepository.findOne.mockResolvedValue({ id: 'model-id' } as Model);
    vehiclesRepository.findOne.mockResolvedValue({
      id: 'vehicle-id',
    } as Vehicle);

    await expect(
      service.create(
        {
          license_plate: 'ABC1234',
          chassis: 'CHASSIS1',
          renavam: 'RENAVAM1',
          year: 2024,
          model_id: 'model-id',
        },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    const vehicleFindOptions = vehiclesRepository.findOne.mock.calls[0][0];
    const vehicleWhere = vehicleFindOptions.where as {
      licensePlate?: string;
    };

    expect(vehicleFindOptions.withDeleted).toBe(true);
    expect(vehicleWhere.licensePlate).toBe('ABC1234');
  });

  it('should reject vehicles with missing or deleted models', async () => {
    modelsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create(
        {
          license_plate: 'ABC1234',
          chassis: 'CHASSIS1',
          renavam: 'RENAVAM1',
          year: 2024,
          model_id: 'missing-model-id',
        },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).rejects.toThrow('Model not found');
    const modelFindOptions = modelsRepository.findOne.mock.calls[0][0];
    const modelWhere = modelFindOptions.where as {
      id?: string;
      deletedAt?: unknown;
    };

    expect(modelWhere.id).toBe('missing-model-id');
    expect(modelWhere.deletedAt).toBeDefined();
  });

  it('should invalidate list cache after creating a vehicle', async () => {
    modelsRepository.findOne.mockResolvedValue({ id: 'model-id' } as Model);
    vehiclesRepository.findOne.mockResolvedValue(null);
    vehiclesRepository.save.mockResolvedValue({ id: 'vehicle-id' } as Vehicle);

    await service.create(
      {
        license_plate: 'ABC1234',
        chassis: 'CHASSIS1',
        renavam: 'RENAVAM1',
        year: 2024,
        model_id: 'model-id',
      },
      { id: 'user-id', nickname: 'aivacol' },
    );

    expect(cacheService.deleteByPattern).toHaveBeenCalledWith(
      'vehicles:list:*',
    );
    expectLastPublishedVehicleEvent(eventPublisher, VEHICLE_CREATED_EVENT, {
      vehicleId: 'vehicle-id',
      actorId: 'user-id',
    });
  });

  it('should invalidate list and item cache after updating a vehicle', async () => {
    cacheService.get.mockResolvedValue(null);
    vehiclesRepository.findOne
      .mockResolvedValueOnce({
        id: 'vehicle-id',
        licensePlate: 'ABC1234',
        chassis: 'CHASSIS1',
        renavam: 'RENAVAM1',
        year: 2024,
        modelId: 'model-id',
      } as Vehicle)
      .mockResolvedValue(null);
    modelsRepository.findOne.mockResolvedValue({ id: 'model-id' } as Model);
    vehiclesRepository.save.mockResolvedValue({ id: 'vehicle-id' } as Vehicle);

    await service.update(
      'vehicle-id',
      { license_plate: 'XYZ1234' },
      { id: 'user-id', nickname: 'aivacol' },
    );

    expect(cacheService.deleteByPattern).toHaveBeenCalledWith(
      'vehicles:list:*',
    );
    expect(cacheService.delete).toHaveBeenCalledWith(
      'vehicles:item:vehicle-id',
    );
    expectLastPublishedVehicleEvent(eventPublisher, VEHICLE_UPDATED_EVENT, {
      vehicleId: 'vehicle-id',
      actorId: 'user-id',
    });
  });

  it('should invalidate list and item cache after deleting a vehicle', async () => {
    cacheService.get.mockResolvedValue(null);
    vehiclesRepository.findOne.mockResolvedValue({
      id: 'vehicle-id',
    } as Vehicle);

    await service.remove('vehicle-id', { id: 'user-id', nickname: 'aivacol' });

    expect(cacheService.deleteByPattern).toHaveBeenCalledWith(
      'vehicles:list:*',
    );
    expect(cacheService.delete).toHaveBeenCalledWith(
      'vehicles:item:vehicle-id',
    );
    expect(vehiclesRepository.softDelete).toHaveBeenCalledWith('vehicle-id');
    expectLastPublishedVehicleEvent(eventPublisher, VEHICLE_DELETED_EVENT, {
      vehicleId: 'vehicle-id',
      actorId: 'user-id',
    });
  });
});
