# Error Contract

All errors should follow this shape:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "path": "/vehicles"
}
```

Validation errors may include an array of messages.
