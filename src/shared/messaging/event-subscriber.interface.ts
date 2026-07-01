import { DomainEvent } from './domain-event.interface';

export const EVENT_SUBSCRIBER = Symbol('EVENT_SUBSCRIBER');

export type EventHandler<TPayload extends Record<string, unknown>> = (
  event: DomainEvent<TPayload>,
) => void | Promise<void>;

export interface EventSubscriber {
  subscribe<TPayload extends Record<string, unknown>>(
    eventName: string,
    handler: EventHandler<TPayload>,
  ): () => void;
}
