import { Global, Module } from '@nestjs/common';
import { EVENT_PUBLISHER } from './event-publisher.interface';
import { EVENT_SUBSCRIBER } from './event-subscriber.interface';
import { LocalEventBusService } from './local-event-bus.service';

@Global()
@Module({
  providers: [
    LocalEventBusService,
    {
      provide: EVENT_PUBLISHER,
      useExisting: LocalEventBusService,
    },
    {
      provide: EVENT_SUBSCRIBER,
      useExisting: LocalEventBusService,
    },
  ],
  exports: [EVENT_PUBLISHER, EVENT_SUBSCRIBER, LocalEventBusService],
})
export class MessagingModule {}
