# Business Rules

## General
- Every persisted entity must have `created_at`, `updated_at`, and `created_by`.
- `created_by` must be filled from the authenticated user.
- IDs should be UUIDs unless there is a strong reason to use numeric IDs.
- Brands, models and vehicles use soft delete through `deleted_at` to preserve
  historical data.

## Models
- Model name is required.
- Model name must be unique within the same brand when brands are implemented.
- Models are soft deleted even when vehicles reference them, preserving the
  historical relationship.

## Vehicles
- License plate is required and must be unique.
- Chassis is required and must be unique.
- Renavam is required and must be unique.
- Year must be valid and reasonable.
- `model_id` is required and must reference an existing model.

## Brands
- Brand name is required and must be unique.
