import { DomainEvent } from './domain-event.interface';

export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');

export interface EventPublisher {
  publish<TPayload extends Record<string, unknown>>(
    event: DomainEvent<TPayload>,
  ): Promise<void>;
}
