import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateUsersTable1700000000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            default: 'NEWID()',
          },
          {
            name: 'nickname',
            type: 'varchar',
            length: '80',
            isUnique: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '160',
            isUnique: true,
          },
          {
            name: 'password_hash',
            type: 'varchar',
            length: '255',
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
        ],
      }),
      true,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
