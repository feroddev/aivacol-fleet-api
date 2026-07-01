# Folder Structure

```txt
src/
  app.module.ts
  main.ts

  common/
    decorators/
      current-user.decorator.ts
    filters/
      http-exception.filter.ts
    guards/
      jwt-auth.guard.ts
    interceptors/
    pipes/
    types/
      authenticated-user.type.ts

  config/
    env.validation.ts
    typeorm.config.ts
    redis.config.ts

  database/
    migrations/
    seeds/
      seed.ts
    data/
      seed_vehicles.json

  modules/
    auth/
      dto/
      auth.controller.ts
      auth.module.ts
      auth.service.ts
      jwt.strategy.ts

    users/
      entities/
      users.module.ts
      users.service.ts

    brands/
      dto/
      entities/
      brands.controller.ts
      brands.module.ts
      brands.service.ts

    models/
      dto/
      entities/
      models.controller.ts
      models.module.ts
      models.service.ts

    vehicles/
      dto/
      entities/
      vehicles.controller.ts
      vehicles.module.ts
      vehicles.service.ts

    health/
      health.controller.ts
      health.module.ts

  shared/
    cache/
      cache-key.helper.ts
      redis-cache.service.ts
    audit/
    messaging/

test/
  e2e/
  fixtures/
```
