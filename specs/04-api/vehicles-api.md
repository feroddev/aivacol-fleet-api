# Vehicles API

All routes require JWT.

## POST /vehicles
Create vehicle and invalidate vehicle cache.

Required fields:
- license_plate
- chassis
- renavam
- year
- model_id

## GET /vehicles
List vehicles using Redis cache.

Query options:
- page
- limit
- search
- model_id

## GET /vehicles/:id
Get vehicle by id using Redis cache.

## PATCH /vehicles/:id
Update vehicle and invalidate vehicle cache.

## PUT /vehicles/:id
Update vehicle and invalidate vehicle cache.

## DELETE /vehicles/:id
Soft delete vehicle and invalidate vehicle cache.
