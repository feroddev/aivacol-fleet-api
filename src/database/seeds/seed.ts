import * as bcrypt from 'bcrypt';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Repository } from 'typeorm';
import dataSource from '../../config/typeorm.data-source';
import { Brand } from '../../modules/brands/entities/brand.entity';
import { Model } from '../../modules/models/entities/model.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Vehicle } from '../../modules/vehicles/entities/vehicle.entity';

type SeedVehicle = {
  brand: string;
  model: string;
  license_plate: string;
  chassis: string;
  renavam: string;
  year: number;
};

async function seed() {
  await dataSource.initialize();

  const usersRepository = dataSource.getRepository(User);
  const brandsRepository = dataSource.getRepository(Brand);
  const modelsRepository = dataSource.getRepository(Model);
  const vehiclesRepository = dataSource.getRepository(Vehicle);

  const user = await getOrCreateUser(usersRepository);

  for (const seedVehicle of loadSeedVehicles()) {
    const brand = await getOrCreateBrand(
      brandsRepository,
      seedVehicle.brand,
      user.id,
    );
    const model = await getOrCreateModel(
      modelsRepository,
      seedVehicle.model,
      brand.id,
      user.id,
    );

    const existingVehicle = await vehiclesRepository.findOne({
      where: { licensePlate: seedVehicle.license_plate },
    });

    if (!existingVehicle) {
      await vehiclesRepository.save(
        vehiclesRepository.create({
          licensePlate: seedVehicle.license_plate,
          chassis: seedVehicle.chassis,
          renavam: seedVehicle.renavam,
          year: seedVehicle.year,
          modelId: model.id,
          createdById: user.id,
        }),
      );
    }
  }

  await dataSource.destroy();
}

function loadSeedVehicles(): SeedVehicle[] {
  const filePath = join(__dirname, '../data/seed_vehicles.json');
  return JSON.parse(readFileSync(filePath, 'utf8')) as SeedVehicle[];
}

async function getOrCreateUser(usersRepository: Repository<User>) {
  const existingUser = await usersRepository.findOne({
    where: { nickname: 'aivacol' },
  });

  if (existingUser) {
    return existingUser;
  }

  const password = process.env.SEED_USER_PASSWORD ?? 'password';
  const passwordHash = await bcrypt.hash(password, 10);

  return usersRepository.save(
    usersRepository.create({
      nickname: 'aivacol',
      name: 'Aivacol User',
      email: 'aivacol@example.com',
      passwordHash,
    }),
  );
}

async function getOrCreateBrand(
  brandsRepository: Repository<Brand>,
  name: string,
  createdById: string,
) {
  const existingBrand = await brandsRepository.findOne({ where: { name } });

  if (existingBrand) {
    return existingBrand;
  }

  return brandsRepository.save(brandsRepository.create({ name, createdById }));
}

async function getOrCreateModel(
  modelsRepository: Repository<Model>,
  name: string,
  brandId: string,
  createdById: string,
) {
  const existingModel = await modelsRepository.findOne({
    where: { name, brandId },
  });

  if (existingModel) {
    return existingModel;
  }

  return modelsRepository.save(
    modelsRepository.create({ name, brandId, createdById }),
  );
}

seed().catch(async (error: unknown) => {
  console.error(error);

  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  process.exit(1);
});
