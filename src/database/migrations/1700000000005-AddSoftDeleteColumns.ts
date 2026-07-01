import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

function createSoftDeleteColumn() {
  return new TableColumn({
    name: 'deleted_at',
    type: 'datetime2',
    isNullable: true,
  });
}

export class AddSoftDeleteColumns1700000000005 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn('brands', createSoftDeleteColumn());
    await queryRunner.addColumn('models', createSoftDeleteColumn());
    await queryRunner.addColumn('vehicles', createSoftDeleteColumn());
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('vehicles', 'deleted_at');
    await queryRunner.dropColumn('models', 'deleted_at');
    await queryRunner.dropColumn('brands', 'deleted_at');
  }
}
