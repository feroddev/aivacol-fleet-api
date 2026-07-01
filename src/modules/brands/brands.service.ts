import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/types/authenticated-user.type';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { Brand } from './entities/brand.entity';

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandsRepository: Repository<Brand>,
  ) {}

  async create(createBrandDto: CreateBrandDto, user: AuthenticatedUser) {
    await this.ensureNameIsAvailable(createBrandDto.name);

    const brand = this.brandsRepository.create({
      name: createBrandDto.name,
      createdById: user.id,
    });

    return this.brandsRepository.save(brand);
  }

  findAll() {
    return this.brandsRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const brand = await this.brandsRepository.findOne({ where: { id } });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async update(id: string, updateBrandDto: UpdateBrandDto) {
    const brand = await this.findOne(id);

    if (updateBrandDto.name) {
      await this.ensureNameIsAvailable(updateBrandDto.name, id);
      brand.name = updateBrandDto.name;
    }

    return this.brandsRepository.save(brand);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.brandsRepository.softDelete(id);
  }

  private async ensureNameIsAvailable(name: string, id?: string) {
    const existingBrand = await this.brandsRepository.findOne({
      withDeleted: true,
      where: {
        name,
        ...(id ? { id: Not(id) } : {}),
      },
    });

    if (existingBrand) {
      throw new ConflictException('Brand name already exists');
    }
  }
}
