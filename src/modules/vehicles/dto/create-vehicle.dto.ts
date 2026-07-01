import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const nextYear = new Date().getFullYear() + 1;

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  license_plate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  chassis: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  renavam: string;

  @IsInt()
  @Min(1900)
  @Max(nextYear)
  year: number;

  @IsUUID()
  model_id: string;
}
