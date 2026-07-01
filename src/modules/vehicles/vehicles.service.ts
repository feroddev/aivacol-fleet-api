import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/types/authenticated-user.type';
import {
  buildVehicleItemCacheKey,
  buildVehiclesListCacheKey,
} from '../../shared/cache/cache-key.helper';
import { RedisCacheService } from '../../shared/cache/redis-cache.service';
import { EVENT_PUBLISHER } from '../../shared/messaging/event-publisher.interface';
import type { EventPublisher } from '../../shared/messaging/event-publisher.interface';
import { Model } from '../models/entities/model.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { ListVehiclesQueryDto } from './dto/list-vehicles-query.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Vehicle } from './entities/vehicle.entity';
import {
  createVehicleCreatedEvent,
  createVehicleDeletedEvent,
  createVehicleUpdatedEvent,
} from './events/vehicle-events';

type VehicleListResponse = {
  data: Vehicle[];
  page: number;
  limit: number;
  total: number;
};

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehiclesRepository: Repository<Vehicle>,
    @InjectRepository(Model)
    private readonly modelsRepository: Repository<Model>,
    private readonly cacheService: RedisCacheService,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: EventPublisher,
  ) {}

  async create(createVehicleDto: CreateVehicleDto, user: AuthenticatedUser) {
    await this.ensureModelExists(createVehicleDto.model_id);
    await this.ensureUniqueFields(createVehicleDto);

    const vehicle = this.vehiclesRepository.create({
      licensePlate: createVehicleDto.license_plate,
      chassis: createVehicleDto.chassis,
      renavam: createVehicleDto.renavam,
      year: createVehicleDto.year,
      modelId: createVehicleDto.model_id,
      createdById: user.id,
    });

    const savedVehicle = await this.vehiclesRepository.save(vehicle);
    await this.invalidateVehicleCache(savedVehicle.id);
    await this.eventPublisher.publish(
      createVehicleCreatedEvent(savedVehicle, user.id),
    );

    return savedVehicle;
  }

  async findAll(query: ListVehiclesQueryDto): Promise<VehicleListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const cacheKey = buildVehiclesListCacheKey({ ...query, page, limit });
    const cached = await this.cacheService.get<VehicleListResponse>(cacheKey);

    if (cached) {
      return cached;
    }

    const queryBuilder = this.vehiclesRepository
      .createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.model', 'model')
      .leftJoinAndSelect('model.brand', 'brand')
      .orderBy('vehicle.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.model_id) {
      queryBuilder.andWhere('vehicle.modelId = :modelId', {
        modelId: query.model_id,
      });
    }

    if (query.search) {
      queryBuilder.andWhere(
        '(vehicle.licensePlate LIKE :search OR vehicle.chassis LIKE :search OR vehicle.renavam LIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    const [data, total] = await queryBuilder.getManyAndCount();
    const response = { data, page, limit, total };

    await this.cacheService.set(cacheKey, response);

    return response;
  }

  async findOne(id: string) {
    const cacheKey = buildVehicleItemCacheKey(id);
    const cached = await this.cacheService.get<Vehicle>(cacheKey);

    if (cached) {
      return cached;
    }

    const vehicle = await this.vehiclesRepository.findOne({
      where: { id },
      relations: { model: { brand: true } },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    await this.cacheService.set(cacheKey, vehicle);

    return vehicle;
  }

  async update(
    id: string,
    updateVehicleDto: UpdateVehicleDto,
    user?: AuthenticatedUser,
  ) {
    const vehicle = await this.findOne(id);
    const modelId = updateVehicleDto.model_id ?? vehicle.modelId;

    await this.ensureModelExists(modelId);
    await this.ensureUniqueFields(updateVehicleDto, id);

    vehicle.licensePlate =
      updateVehicleDto.license_plate ?? vehicle.licensePlate;
    vehicle.chassis = updateVehicleDto.chassis ?? vehicle.chassis;
    vehicle.renavam = updateVehicleDto.renavam ?? vehicle.renavam;
    vehicle.year = updateVehicleDto.year ?? vehicle.year;
    vehicle.modelId = modelId;

    const savedVehicle = await this.vehiclesRepository.save(vehicle);
    await this.invalidateVehicleCache(id);
    await this.eventPublisher.publish(
      createVehicleUpdatedEvent(savedVehicle, user?.id),
    );

    return savedVehicle;
  }

  async remove(id: string, user?: AuthenticatedUser) {
    const vehicle = await this.findOne(id);
    await this.vehiclesRepository.softDelete(id);
    await this.invalidateVehicleCache(id);
    await this.eventPublisher.publish(
      createVehicleDeletedEvent(vehicle, user?.id),
    );
  }

  private async ensureModelExists(modelId: string) {
    const model = await this.modelsRepository.findOne({
      where: { id: modelId, deletedAt: IsNull() },
    });

    if (!model) {
      throw new BadRequestException('Model not found');
    }
  }

  private async ensureUniqueFields(
    dto: Partial<CreateVehicleDto & UpdateVehicleDto>,
    id?: string,
  ) {
    await this.ensureUniqueField('licensePlate', dto.license_plate, id);
    await this.ensureUniqueField('chassis', dto.chassis, id);
    await this.ensureUniqueField('renavam', dto.renavam, id);
  }

  private async ensureUniqueField(
    field: 'licensePlate' | 'chassis' | 'renavam',
    value: string | undefined,
    id?: string,
  ) {
    if (!value) {
      return;
    }

    const existingVehicle = await this.vehiclesRepository.findOne({
      withDeleted: true,
      where: {
        [field]: value,
        ...(id ? { id: Not(id) } : {}),
      },
    });

    if (existingVehicle) {
      throw new ConflictException(`Vehicle ${field} already exists`);
    }
  }

  private async invalidateVehicleCache(vehicleId?: string) {
    await this.cacheService.deleteByPattern('vehicles:list:*');

    if (vehicleId) {
      await this.cacheService.delete(buildVehicleItemCacheKey(vehicleId));
    }
  }
}
