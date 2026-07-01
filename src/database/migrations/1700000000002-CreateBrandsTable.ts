import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateBrandsTable1700000000002 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'brands',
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
            isUnique: true,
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
      'brands',
      new TableIndex({
        name: 'IDX_BRANDS_CREATED_BY',
        columnNames: ['created_by'],
      }),
    );

    await queryRunner.createForeignKey(
      'brands',
      new TableForeignKey({
        name: 'FK_BRANDS_CREATED_BY',
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('brands', 'FK_BRANDS_CREATED_BY');
    await queryRunner.dropIndex('brands', 'IDX_BRANDS_CREATED_BY');
    await queryRunner.dropTable('brands');
  }
}
