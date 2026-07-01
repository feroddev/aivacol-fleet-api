# Migrations

Migrations are mandatory.

Rules:
- Do not use `synchronize: true`.
- Create migrations for users, brands, models and vehicles.
- Add unique constraints for license plate, chassis, renavam, brand name, user email and user nickname.
- Add indexes for foreign keys.
- Add rollback logic in every migration.

Expected order:
1. CreateUsersTable
2. CreateBrandsTable
3. CreateModelsTable
4. CreateVehiclesTable

Additional incremental migrations must preserve existing data. Soft delete support
adds nullable `deleted_at` columns to `brands`, `models` and `vehicles`.
