# Messaging

## Goal

Messaging is implemented behind application contracts so vehicle domain actions can publish events without depending on a concrete broker.

## Contracts

- `EventPublisher` publishes domain events.
- `EventSubscriber` subscribes handlers to event names.
- `MessagingModule` provides both contracts through dependency injection.

## Initial Adapter

The current adapter is `LocalEventBusService`, an in-process asynchronous event bus intended for tests and local delivery. It can be replaced by RabbitMQ, Kafka or SQS by binding the same DI tokens to a broker-backed provider.

## Vehicle Events

- `vehicle.created`
- `vehicle.updated`
- `vehicle.deleted`

Each event includes `vehicleId`, optional `modelId`, optional `licensePlate`, optional `actorId`, `occurredAt` and `version`.

