import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const nextYear = new Date().getFullYear() + 1;

export class UpdateVehicleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  license_plate?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  chassis?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  renavam?: string;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(nextYear)
  year?: number;

  @IsOptional()
  @IsUUID()
  model_id?: string;
}
