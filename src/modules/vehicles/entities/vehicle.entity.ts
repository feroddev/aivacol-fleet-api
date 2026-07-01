import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Model } from '../../models/entities/model.entity';
import { User } from '../../users/entities/user.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'license_plate', type: 'varchar', length: 20, unique: true })
  licensePlate: string;

  @Column({ type: 'varchar', length: 80, unique: true })
  chassis: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  renavam: string;

  @Column({ type: 'int' })
  year: number;

  @Index('IDX_VEHICLES_MODEL_ID')
  @Column({ name: 'model_id', type: 'uniqueidentifier' })
  modelId: string;

  @ManyToOne(() => Model, (model) => model.vehicles, { nullable: false })
  @JoinColumn({ name: 'model_id' })
  model: Model;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime2' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime2', nullable: true })
  deletedAt: Date | null;

  @Index('IDX_VEHICLES_CREATED_BY')
  @Column({ name: 'created_by', type: 'uniqueidentifier' })
  createdById: string;

  @ManyToOne(() => User, (user) => user.vehicles, { nullable: false })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;
}
