# Seeds

## Default user
Create a default user:
- nickname: `aivacol`
- name: `Aivacol User`
- email: `aivacol@example.com`
- password: configured by `SEED_USER_PASSWORD`, fallback only for local development

## Vehicles mock
The repository must include:

```txt
src/database/data/seed_vehicles.json
```

The seed file must include sample vehicles with valid model and brand references.
