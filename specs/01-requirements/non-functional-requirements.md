# Non-Functional Requirements

- The application must use environment variables for configuration.
- The application must validate required environment variables on startup.
- Database schema must be managed using migrations.
- `synchronize` must be disabled in TypeORM.
- The codebase must be modular and easy to test.
- Business rules must live in services/use cases, not controllers.
- DTOs must validate input with `class-validator`.
- Passwords must be hashed.
- Errors must use NestJS HTTP exceptions.
- Tests must be automated with Jest.
