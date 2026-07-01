import { Test, TestingModule } from '@nestjs/testing';
import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  NotFoundException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types';
import { IS_PUBLIC_KEY } from '../src/common/decorators/public.decorator';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { ModelsController } from '../src/modules/models/models.controller';
import { ModelsService } from '../src/modules/models/models.service';
import { VehiclesController } from '../src/modules/vehicles/vehicles.controller';
import { VehiclesService } from '../src/modules/vehicles/vehicles.service';

class TestJwtGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const requestContext = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: { id: string; nickname: string };
    }>();

    if (!requestContext.headers.authorization) {
      throw new UnauthorizedException();
    }

    requestContext.user = { id: 'user-id', nickname: 'aivacol' };
    return true;
  }
}

describe('Fleet API (e2e)', () => {
  let app: INestApplication<App>;
  const authService = {
    login: jest.fn(),
  };
  const modelsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  const vehiclesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController, ModelsController, VehiclesController],
      providers: [
        Reflector,
        { provide: AuthService, useValue: authService },
        { provide: ModelsService, useValue: modelsService },
        { provide: VehiclesService, useValue: vehiclesService },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalGuards(new TestJwtGuard(app.get(Reflector)));
    await app.init();
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await app.close();
  });

  it('should return a JWT when login succeeds', async () => {
    authService.login.mockResolvedValue({
      accessToken: 'jwt-token',
      tokenType: 'Bearer',
    });

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol', password: 'password' })
      .expect(201)
      .expect({ accessToken: 'jwt-token', tokenType: 'Bearer' });
  });

  it('should reject login when credentials are invalid', async () => {
    authService.login.mockRejectedValue(new UnauthorizedException());

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol', password: 'wrong' })
      .expect(401);
  });

  it('should reject protected routes without authentication', async () => {
    await request(app.getHttpServer()).get('/models').expect(401);
  });

  it('should create and list models when authenticated', async () => {
    modelsService.create.mockResolvedValue({ id: 'model-id', name: 'Corolla' });
    modelsService.findAll.mockResolvedValue([
      { id: 'model-id', name: 'Corolla' },
    ]);

    await request(app.getHttpServer())
      .post('/models')
      .set('Authorization', 'Bearer token')
      .send({ name: 'Corolla' })
      .expect(201)
      .expect({ id: 'model-id', name: 'Corolla' });

    expect(modelsService.create).toHaveBeenCalledWith(
      { name: 'Corolla' },
      { id: 'user-id', nickname: 'aivacol' },
    );

    await request(app.getHttpServer())
      .get('/models')
      .set('Authorization', 'Bearer token')
      .expect(200)
      .expect([{ id: 'model-id', name: 'Corolla' }]);
  });

  it('should create and list vehicles when authenticated', async () => {
    vehiclesService.create.mockResolvedValue({
      id: 'vehicle-id',
      licensePlate: 'ABC1234',
    });
    vehiclesService.findAll.mockResolvedValue({
      data: [{ id: 'vehicle-id', licensePlate: 'ABC1234' }],
      page: 1,
      limit: 10,
      total: 1,
    });

    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Authorization', 'Bearer token')
      .send({
        license_plate: 'ABC1234',
        chassis: 'CHASSIS1',
        renavam: 'RENAVAM1',
        year: 2024,
        model_id: '550e8400-e29b-41d4-a716-446655440000',
      })
      .expect(201)
      .expect({ id: 'vehicle-id', licensePlate: 'ABC1234' });

    expect(vehiclesService.create).toHaveBeenCalledWith(
      {
        license_plate: 'ABC1234',
        chassis: 'CHASSIS1',
        renavam: 'RENAVAM1',
        year: 2024,
        model_id: '550e8400-e29b-41d4-a716-446655440000',
      },
      { id: 'user-id', nickname: 'aivacol' },
    );

    await request(app.getHttpServer())
      .get('/vehicles')
      .set('Authorization', 'Bearer token')
      .expect(200)
      .expect({
        data: [{ id: 'vehicle-id', licensePlate: 'ABC1234' }],
        page: 1,
        limit: 10,
        total: 1,
      });
  });

  it('should update vehicles with PUT when authenticated', async () => {
    vehiclesService.update.mockResolvedValue({
      id: 'vehicle-id',
      licensePlate: 'XYZ1234',
      year: 2025,
    });

    await request(app.getHttpServer())
      .put('/vehicles/vehicle-id')
      .set('Authorization', 'Bearer token')
      .send({
        license_plate: 'XYZ1234',
        year: 2025,
      })
      .expect(200)
      .expect({
        id: 'vehicle-id',
        licensePlate: 'XYZ1234',
        year: 2025,
      });

    expect(vehiclesService.update).toHaveBeenCalledWith(
      'vehicle-id',
      {
        license_plate: 'XYZ1234',
        year: 2025,
      },
      { id: 'user-id', nickname: 'aivacol' },
    );
  });

  it('should reject invalid vehicle payloads through validation pipe', async () => {
    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Authorization', 'Bearer token')
      .send({
        license_plate: '',
        chassis: 'CHASSIS1',
        renavam: 'RENAVAM1',
        year: 1800,
        model_id: 'not-a-uuid',
      })
      .expect(400);
  });

  it('should delete vehicles when authenticated', async () => {
    vehiclesService.remove.mockResolvedValue(undefined);
    vehiclesService.findOne.mockRejectedValue(new NotFoundException());
    vehiclesService.findAll.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    });

    await request(app.getHttpServer())
      .delete('/vehicles/vehicle-id')
      .set('Authorization', 'Bearer token')
      .expect(200);

    expect(vehiclesService.remove).toHaveBeenCalledWith('vehicle-id', {
      id: 'user-id',
      nickname: 'aivacol',
    });

    await request(app.getHttpServer())
      .get('/vehicles/vehicle-id')
      .set('Authorization', 'Bearer token')
      .expect(404);

    await request(app.getHttpServer())
      .get('/vehicles')
      .set('Authorization', 'Bearer token')
      .expect(200)
      .expect({
        data: [],
        page: 1,
        limit: 10,
        total: 0,
      });
  });
});
