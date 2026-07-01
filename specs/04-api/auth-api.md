# Auth API

## POST /auth/login
Public route.

Request:
```json
{
  "nickname": "aivacol",
  "password": "password"
}
```

Response:
```json
{
  "accessToken": "jwt-token",
  "tokenType": "Bearer"
}
```
