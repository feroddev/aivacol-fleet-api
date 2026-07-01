# Clean Architecture Boundaries

- Controllers cannot access TypeORM repositories directly.
- Controllers cannot access Redis directly.
- Services may coordinate repositories, Redis and events.
- Entities must not depend on controllers, services or DTOs.
- DTOs must not be reused as entities.
- Cache keys must be centralized.
- Error format must be consistent across modules.
