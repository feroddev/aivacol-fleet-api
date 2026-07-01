import { ConflictException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Brand } from './entities/brand.entity';
import { BrandsService } from './brands.service';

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

describe('BrandsService', () => {
  let service: BrandsService;
  let brandsRepository: MockRepository<Brand>;

  beforeEach(() => {
    brandsRepository = createRepositoryMock<Brand>();
    service = new BrandsService(brandsRepository as Repository<Brand>);
  });

  it('should create a brand with the authenticated user as creator', async () => {
    brandsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create(
        { name: 'Toyota' },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).resolves.toEqual({
      name: 'Toyota',
      createdById: 'user-id',
    });
  });

  it('should reject duplicated brand names', async () => {
    brandsRepository.findOne.mockResolvedValue({ id: 'brand-id' } as Brand);

    await expect(
      service.create(
        { name: 'Toyota' },
        { id: 'user-id', nickname: 'aivacol' },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    const findOptions = brandsRepository.findOne.mock.calls[0][0];

    expect(findOptions.withDeleted).toBe(true);
    expect(findOptions.where).toEqual({ name: 'Toyota' });
  });

  it('should reject updates for missing brands', async () => {
    brandsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.update('missing-brand-id', { name: 'Toyota' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should soft delete an existing brand', async () => {
    brandsRepository.findOne.mockResolvedValue({ id: 'brand-id' } as Brand);

    await service.remove('brand-id');

    expect(brandsRepository.softDelete).toHaveBeenCalledWith('brand-id');
  });
});
