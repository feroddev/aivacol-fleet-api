# Final Checklist

Before delivery, run:

```bash
npm run lint
npm run test
npm run test:e2e
npm run build
docker compose up --build
```

Project cannot be considered finished while any of these commands fail.

Final repository must include:
- Source code
- Specs folder
- Cursor rules
- Migrations
- Seeds
- `seed_vehicles.json`
- Dockerfile
- docker-compose.yml
- README
