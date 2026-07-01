# Functional Requirements

## Auth
- The system must allow login using the seeded user `aivacol`.
- The login endpoint must return a valid JWT access token.
- All application routes must require JWT, except `/auth/login` and `/health`.

## Models
- Create a model.
- Update a model.
- List models.
- Get model by id.
- Remove a model.
- Associate a model with a brand when brands are enabled.

## Vehicles
- Register a vehicle.
- Update a vehicle.
- List vehicles.
- Get vehicle by id.
- Remove a vehicle.
- Associate each vehicle with a model.

## Brands Bonus
- Create a brand.
- Update a brand.
- List brands.
- Get brand by id.
- Remove a brand.

## Seeds
- Seed default user `aivacol`.
- Include `seed_vehicles.json` in the repository.
