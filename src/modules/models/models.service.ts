import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/types/authenticated-user.type';
import { Brand } from '../brands/entities/brand.entity';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { Model } from './entities/model.entity';

@Injectable()
export class ModelsService {
  constructor(
    @InjectRepository(Model)
    private readonly modelsRepository: Repository<Model>,
    @InjectRepository(Brand)
    private readonly brandsRepository: Repository<Brand>,
  ) {}

  async create(createModelDto: CreateModelDto, user: AuthenticatedUser) {
    const brandId = createModelDto.brand_id ?? null;
    await this.ensureBrandExists(brandId);
    await this.ensureNameIsAvailable(createModelDto.name, brandId);

    const model = this.modelsRepository.create({
      name: createModelDto.name,
      brandId,
      createdById: user.id,
    });

    return this.modelsRepository.save(model);
  }

  findAll() {
    return this.modelsRepository.find({
      relations: { brand: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string) {
    const model = await this.modelsRepository.findOne({
      where: { id },
      relations: { brand: true },
    });

    if (!model) {
      throw new NotFoundException('Model not found');
    }

    return model;
  }

  async update(id: string, updateModelDto: UpdateModelDto) {
    const model = await this.findOne(id);
    const brandId = updateModelDto.brand_id ?? model.brandId ?? null;
    const name = updateModelDto.name ?? model.name;

    await this.ensureBrandExists(brandId);
    await this.ensureNameIsAvailable(name, brandId, id);

    model.name = name;
    model.brandId = brandId;

    return this.modelsRepository.save(model);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.modelsRepository.softDelete(id);
  }

  private async ensureBrandExists(brandId: string | null) {
    if (!brandId) {
      return;
    }

    const brand = await this.brandsRepository.findOne({
      where: { id: brandId, deletedAt: IsNull() },
    });

    if (!brand) {
      throw new BadRequestException('Brand not found');
    }
  }

  private async ensureNameIsAvailable(
    name: string,
    brandId: string | null,
    id?: string,
  ) {
    const existingModel = await this.modelsRepository.findOne({
      withDeleted: true,
      where: {
        name,
        brandId: brandId ?? IsNull(),
        ...(id ? { id: Not(id) } : {}),
      },
    });

    if (existingModel) {
      throw new ConflictException('Model name already exists for this brand');
    }
  }
}
