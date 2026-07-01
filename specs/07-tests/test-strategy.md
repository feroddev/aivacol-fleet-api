# Test Strategy

Use Jest.

Required test groups:
- Unit tests for services.
- DTO validation tests where useful.
- Integration/e2e tests for auth and main CRUD flows.
- Cache behavior tests for vehicles.

Minimum expected tests:
- Auth login success.
- Auth login failure.
- Protected route rejects unauthenticated request.
- Create model.
- List models.
- Create vehicle.
- List vehicles with cache.
- Update vehicle invalidates cache.
- Delete vehicle invalidates cache.
