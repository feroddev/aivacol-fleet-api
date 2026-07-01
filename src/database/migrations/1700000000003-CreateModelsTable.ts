import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
  TableUnique,
} from 'typeorm';

export class CreateModelsTable1700000000003 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'models',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            default: 'NEWID()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
          },
          {
            name: 'brand_id',
            type: 'uniqueidentifier',
            isNullable: true,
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

    await queryRunner.createUniqueConstraint(
      'models',
      new TableUnique({
        name: 'UQ_MODELS_NAME_BRAND',
        columnNames: ['name', 'brand_id'],
      }),
    );

    await queryRunner.createIndex(
      'models',
      new TableIndex({
        name: 'IDX_MODELS_BRAND_ID',
        columnNames: ['brand_id'],
      }),
    );

    await queryRunner.createIndex(
      'models',
      new TableIndex({
        name: 'IDX_MODELS_CREATED_BY',
        columnNames: ['created_by'],
      }),
    );

    await queryRunner.createForeignKey(
      'models',
      new TableForeignKey({
        name: 'FK_MODELS_BRAND_ID',
        columnNames: ['brand_id'],
        referencedTableName: 'brands',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.createForeignKey(
      'models',
      new TableForeignKey({
        name: 'FK_MODELS_CREATED_BY',
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('models', 'FK_MODELS_CREATED_BY');
    await queryRunner.dropForeignKey('models', 'FK_MODELS_BRAND_ID');
    await queryRunner.dropIndex('models', 'IDX_MODELS_CREATED_BY');
    await queryRunner.dropIndex('models', 'IDX_MODELS_BRAND_ID');
    await queryRunner.dropUniqueConstraint('models', 'UQ_MODELS_NAME_BRAND');
    await queryRunner.dropTable('models');
  }
}
