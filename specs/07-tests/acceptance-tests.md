# Acceptance Tests

## Auth
- Given seeded user `aivacol`, login must return JWT.
- Given wrong credentials, login must return 401.

## Models
- Authenticated user can create, list, get, update and delete models.

## Vehicles
- Authenticated user can create, list, get, update and delete vehicles.
- Creating a vehicle with duplicated license plate must fail.
- Creating a vehicle with invalid model id must fail.

## Cache
- First vehicle list request reads from database and writes cache.
- Second same request reads from Redis.
- Creating, updating or deleting a vehicle clears vehicle cache.
