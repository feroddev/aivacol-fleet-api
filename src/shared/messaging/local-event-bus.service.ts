import { Injectable } from '@nestjs/common';
import { DomainEvent } from './domain-event.interface';
import { EventPublisher } from './event-publisher.interface';
import { EventHandler, EventSubscriber } from './event-subscriber.interface';

@Injectable()
export class LocalEventBusService implements EventPublisher, EventSubscriber {
  private readonly handlers = new Map<
    string,
    Set<EventHandler<Record<string, unknown>>>
  >();

  async publish<TPayload extends Record<string, unknown>>(
    event: DomainEvent<TPayload>,
  ): Promise<void> {
    const eventHandlers = this.handlers.get(event.name);

    if (!eventHandlers || eventHandlers.size === 0) {
      return;
    }

    await Promise.all(
      [...eventHandlers].map(async (handler) => {
        await handler(event);
      }),
    );
  }

  subscribe<TPayload extends Record<string, unknown>>(
    eventName: string,
    handler: EventHandler<TPayload>,
  ): () => void {
    const handlers =
      this.handlers.get(eventName) ??
      new Set<EventHandler<Record<string, unknown>>>();
    const typedHandler = handler as EventHandler<Record<string, unknown>>;

    handlers.add(typedHandler);
    this.handlers.set(eventName, handlers);

    return () => {
      handlers.delete(typedHandler);
    };
  }
}
