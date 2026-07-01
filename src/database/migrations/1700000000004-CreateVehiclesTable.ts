import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateVehiclesTable1700000000004 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'vehicles',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            default: 'NEWID()',
          },
          {
            name: 'license_plate',
            type: 'varchar',
            length: '20',
            isUnique: true,
          },
          {
            name: 'chassis',
            type: 'varchar',
            length: '80',
            isUnique: true,
          },
          {
            name: 'renavam',
            type: 'varchar',
            length: '40',
            isUnique: true,
          },
          {
            name: 'year',
            type: 'int',
          },
          {
            name: 'model_id',
            type: 'uniqueidentifier',
          },
          {
            name: 'created_at',
            type: 'datetime2',
            default: 'SYSUTCDATETIME()',
          },
          {
            name: 'updated_at',
            type: 'datetime2',
            default: 'SYSUTCDATETIME()',
          },
          {
            name: 'created_by',
            type: 'uniqueidentifier',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'vehicles',
      new TableIndex({
        name: 'IDX_VEHICLES_MODEL_ID',
        columnNames: ['model_id'],
      }),
    );

    await queryRunner.createIndex(
      'vehicles',
      new TableIndex({
        name: 'IDX_VEHICLES_CREATED_BY',
        columnNames: ['created_by'],
      }),
    );

    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        name: 'FK_VEHICLES_MODEL_ID',
        columnNames: ['model_id'],
        referencedTableName: 'models',
        referencedColumnNames: ['id'],
      }),
    );

    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        name: 'FK_VEHICLES_CREATED_BY',
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('vehicles', 'FK_VEHICLES_CREATED_BY');
    await queryRunner.dropForeignKey('vehicles', 'FK_VEHICLES_MODEL_ID');
    await queryRunner.dropIndex('vehicles', 'IDX_VEHICLES_CREATED_BY');
    await queryRunner.dropIndex('vehicles', 'IDX_VEHICLES_MODEL_ID');
    await queryRunner.dropTable('vehicles');
  }
}
