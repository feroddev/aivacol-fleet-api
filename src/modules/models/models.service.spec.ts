import { ConflictException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Brand } from '../brands/entities/brand.entity';
import { Model } from './entities/model.entity';
import { ModelsService } from './models.service';

type MockRepository<T extends object> = jest.Mocked<
  Pick<Repository<T>, 'create' | 'save' | 'find' | 'findOne' | 'softDelete'>
>;

function createRepositoryMock<T extends object>(): MockRepository<T> {
  return {
    create: jest.fn((value: T) => value),
    save: jest.fn((value: T) => Promise.resolve(value)),
    find: jest.fn(),
    findOne: jest.fn(),
    softDelete: jest.fn(),
  } as unknown as MockRepository<T>;
}

describe('ModelsService', () => {
  let service: ModelsService;
  let modelsRepository: MockRepository<Model>;
  let brandsRepository: MockRepository<Brand>;

  beforeEach(() => {
    modelsRepository = createRepositoryMock<Model>();
    brandsRepository = createRepositoryMock<Brand>();
    service = new ModelsService(
      modelsRepository as Repository<Model>,
      brandsRepository as Repository<Brand>,
    );
  });

  it('should create a model for an existing brand', async () => {
    brandsRepository.findOne.mockResolvedValue({ id: 'brand-id' } as Brand);
    modelsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create(
        { name: 'Corolla', brand_id: 'brand-id' },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).resolves.toEqual({
      name: 'Corolla',
      brandId: 'brand-id',
      createdById: 'user-id',
    });
    const brandFindOptions = brandsRepository.findOne.mock.calls[0][0];
    const brandWhere = brandFindOptions.where as {
      id?: string;
      deletedAt?: unknown;
    };

    expect(brandWhere.id).toBe('brand-id');
    expect(brandWhere.deletedAt).toBeDefined();
  });

  it('should reject duplicated model names for the same brand', async () => {
    brandsRepository.findOne.mockResolvedValue({ id: 'brand-id' } as Brand);
    modelsRepository.findOne.mockResolvedValue({ id: 'model-id' } as Model);

    await expect(
      service.create(
        { name: 'Corolla', brand_id: 'brand-id' },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    const modelFindOptions = modelsRepository.findOne.mock.calls[0][0];
    const modelWhere = modelFindOptions.where as {
      name?: string;
      brandId?: string;
    };

    expect(modelFindOptions.withDeleted).toBe(true);
    expect(modelWhere.name).toBe('Corolla');
    expect(modelWhere.brandId).toBe('brand-id');
  });

  it('should soft delete an existing model', async () => {
    modelsRepository.findOne.mockResolvedValue({ id: 'model-id' } as Model);

    await service.remove('model-id');

    expect(modelsRepository.softDelete).toHaveBeenCalledWith('model-id');
  });
});
