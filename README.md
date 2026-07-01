# Aivacol Fleet Management API

Backend do teste técnico de Gestão de Frota da Aivacol, implementado com NestJS, TypeORM, SQL Server, Redis, JWT e Jest.

## Desenvolvimento com SDD

Este projeto foi desenvolvido com **SDD (Spec-Driven Development)**, priorizando agilidade e maestria no desenvolvimento direcionado com IA. As especificações em `/specs` definem requisitos, arquitetura, contratos de API, estratégia de cache, testes e entrega antes da implementação, servindo como fonte de verdade para o código e para a validação do desafio técnico.

## Stack

- Node.js 18+
- NestJS 11
- TypeORM
- SQL Server
- Redis com `ioredis`
- Mensageria local via providers NestJS, preparada para broker
- JWT com Passport
- Jest e Supertest
- Docker Compose

## Configuração

Copie o arquivo de exemplo e ajuste os valores se necessário:

```bash
cp .env.example .env
```

Variáveis principais:

- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `REDIS_HOST`, `REDIS_PORT`, `VEHICLES_CACHE_TTL_SECONDS`
- `SEED_USER_PASSWORD`

A aplicação valida as variáveis obrigatórias na inicialização.

## Execução Local

Instale as dependências:

```bash
npm install
```

Suba SQL Server e Redis localmente, crie o banco configurado em `DB_DATABASE`, depois execute:

```bash
npm run migration:run
npm run seed
npm run start:dev
```

Usuário seed:

- nickname: `aivacol`
- password: valor de `SEED_USER_PASSWORD` ou `password` em ambiente local

## Docker

O Compose sobe SQL Server, cria o database, sobe Redis, roda migrations, executa seed e inicia a API:

```bash
docker compose up --build
```

API padrão: `http://localhost:3000`.

## Postman

Importe `postman_collection.json` no Postman para validar health, auth e CRUD de brands, models e vehicles. A collection usa `baseUrl` com valor padrão `http://localhost:3000`, faz login com o usuário seed `aivacol` / `password` e salva token e IDs em variáveis da collection.

## Migrations e Seeds

Migrations:

```bash
npm run migration:run
npm run migration:revert
```

Seed:

```bash
npm run seed
```

O mock obrigatório está em `src/database/data/seed_vehicles.json`.

Soft delete:

- `brands`, `models` e `vehicles` possuem `deleted_at` nullable.
- `DELETE` nessas rotas marca `deleted_at` e as consultas padrão do TypeORM retornam apenas registros ativos.
- `users` não recebeu `deleted_at` porque não há fluxo de exclusão de usuários na API.

## Testes

```bash
npm run lint
npm run test
npm run test:e2e
npm run build
```

Coberturas implementadas:

- Auth login success and failure
- Protected route rejects unauthenticated requests
- Models service business rules
- Vehicles service validation and cache invalidation
- Soft delete behavior for brands, models and vehicles
- Vehicle domain events publishing
- DTO validation for invalid vehicle payloads
- Main HTTP flows for auth, models and vehicles

## Autenticação

Faça login:

```http
POST /auth/login
Content-Type: application/json

{
  "nickname": "aivacol",
  "password": "password"
}
```

Resposta:

```json
{
  "accessToken": "jwt-token",
  "tokenType": "Bearer"
}
```

Use o token nas rotas protegidas:

```http
Authorization: Bearer <token>
```

Rotas públicas:

- `POST /auth/login`
- `GET /health`

## Rotas

Brands:

- `POST /brands`
- `GET /brands`
- `GET /brands/:id`
- `PATCH /brands/:id`
- `DELETE /brands/:id`

Models:

- `POST /models`
- `GET /models`
- `GET /models/:id`
- `PATCH /models/:id`
- `DELETE /models/:id`

Vehicles:

- `POST /vehicles`
- `GET /vehicles?page=1&limit=10&search=ABC&model_id=<uuid>`
- `GET /vehicles/:id`
- `PUT /vehicles/:id`
- `PATCH /vehicles/:id`
- `DELETE /vehicles/:id`

Campos de criação de veículo:

```json
{
  "license_plate": "ABC1234",
  "chassis": "CHASSIS1",
  "renavam": "RENAVAM1",
  "year": 2024,
  "model_id": "uuid"
}
```

## Cache

Consultas de vehicles usam Redis:

- `GET /vehicles`: chave `vehicles:list:{hashOfQueryParams}`
- `GET /vehicles/:id`: chave `vehicles:item:{vehicleId}`
- TTL configurado por `VEHICLES_CACHE_TTL_SECONDS`
- `POST`, `PUT`, `PATCH` e `DELETE /vehicles` invalidam listas e item afetado

## Mensageria

O projeto implementa mensageria por contratos em `MessagingModule`:

- `EventPublisher` para publicação de eventos de domínio
- `EventSubscriber` para inscrição de handlers
- `LocalEventBusService` como adapter inicial em memória

Os eventos emitidos por `VehiclesService` são:

- `vehicle.created`
- `vehicle.updated`
- `vehicle.deleted`

Cada evento inclui `vehicleId`, `modelId`, `licensePlate`, `actorId`, `occurredAt` e `version` quando aplicável. A implementação atual é simples para manter o teste executável sem broker externo, mas os services dependem apenas dos tokens de DI, permitindo trocar por RabbitMQ, Kafka ou SQS sem alterar controllers ou regras de negócio.

## Arquitetura

O projeto usa módulos por domínio:

- `AuthModule`
- `UsersModule`
- `BrandsModule`
- `ModelsModule`
- `VehiclesModule`
- `HealthModule`
- `CacheModule`
- `MessagingModule`

Controllers recebem HTTP e delegam para services. Services concentram regras de negócio, repositórios TypeORM, cache e publicação de eventos. Entidades representam apenas o mapeamento de persistência. O contrato de erro global segue o formato especificado em `/specs`.

## Bônus Implementados

- Brands CRUD
- Users seed
- Brand to model relationship
- Mensageria com eventos de domínio de vehicles
- Dockerfile multistage
- Docker Compose com app, SQL Server e Redis
