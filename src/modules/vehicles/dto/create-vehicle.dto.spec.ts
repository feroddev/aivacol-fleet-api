import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateVehicleDto } from './create-vehicle.dto';

describe('CreateVehicleDto', () => {
  it('should accept a valid vehicle payload', async () => {
    const dto = plainToInstance(CreateVehicleDto, {
      license_plate: 'ABC1234',
      chassis: 'CHASSIS1',
      renavam: 'RENAVAM1',
      year: 2024,
      model_id: '550e8400-e29b-41d4-a716-446655440000',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('should reject invalid year and missing required fields', async () => {
    const dto = plainToInstance(CreateVehicleDto, {
      license_plate: '',
      year: 1800,
      model_id: 'not-a-uuid',
    });

    const errors = await validate(dto);
    const properties = errors.map((error) => error.property);

    expect(properties).toEqual(
      expect.arrayContaining([
        'license_plate',
        'chassis',
        'renavam',
        'year',
        'model_id',
      ]),
    );
  });
});
