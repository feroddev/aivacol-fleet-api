# Redis Cache Strategy

Redis cache is mandatory for vehicle queries.

## Required behavior
- Cache `GET /vehicles` responses.
- Cache `GET /vehicles/:id` responses.
- TTL must be configured by `VEHICLES_CACHE_TTL_SECONDS`.
- Cache must be invalidated when a vehicle is created, updated or deleted.

## Key pattern
```txt
vehicles:list:{hashOfQueryParams}
vehicles:item:{vehicleId}
```

## Invalidation
On create, update or delete:
- Delete all `vehicles:list:*` keys.
- Delete `vehicles:item:{id}` when id is known.

## Testing
Tests must verify:
- Query result is cached.
- Second same query uses cache.
- Create invalidates list cache.
- Update invalidates list and item cache.
- Delete invalidates list and item cache.
