# Route Protection

Public routes:
- POST /auth/login
- GET /health

Protected routes:
- /brands
- /models
- /vehicles
- any future business route

Use a global JWT guard or controller-level guards consistently.
