# Architecture

Use modular NestJS with clean boundaries.

Recommended modules:
- AuthModule
- UsersModule
- BrandsModule
- ModelsModule
- VehiclesModule
- CacheModule
- DatabaseModule
- HealthModule
- AuditModule bonus
- MessagingModule bonus

Layer responsibility:

## Controllers
- Receive HTTP requests.
- Validate DTOs through NestJS pipes.
- Call services.
- Do not contain business rules.

## Services
- Implement business rules.
- Coordinate repositories, cache and messaging.
- Throw domain/application exceptions.

## Repositories
- Use TypeORM repositories.
- Encapsulate persistence-specific queries when needed.

## Entities
- Define database mapping only.
- Avoid business logic that depends on infrastructure.
