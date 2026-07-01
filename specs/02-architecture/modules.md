# Modules

## AuthModule
Handles login, JWT creation and JWT strategy.

## UsersModule
Handles seeded users and user lookup for authentication.

## BrandsModule
Bonus CRUD for vehicle brands.

## ModelsModule
Mandatory CRUD for vehicle models.

## VehiclesModule
Mandatory CRUD for vehicles and Redis cache invalidation.

## Shared Cache
Provides reusable Redis cache helpers.

## Shared Messaging
Provides event publisher/subscriber contracts and the local event bus adapter.

## Database
Owns TypeORM configuration, migrations and seeds.
