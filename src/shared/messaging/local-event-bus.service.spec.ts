import { LocalEventBusService } from './local-event-bus.service';

describe('LocalEventBusService', () => {
  let service: LocalEventBusService;

  beforeEach(() => {
    service = new LocalEventBusService();
  });

  it('should deliver published events to subscribed handlers', async () => {
    const handler = jest.fn();

    service.subscribe('vehicle.created', handler);

    await service.publish({
      name: 'vehicle.created',
      payload: { vehicleId: 'vehicle-id' },
      occurredAt: new Date(),
      version: 1,
    });

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'vehicle.created',
        payload: { vehicleId: 'vehicle-id' },
      }),
    );
  });

  it('should stop delivering events after unsubscribing a handler', async () => {
    const handler = jest.fn();
    const unsubscribe = service.subscribe('vehicle.deleted', handler);

    unsubscribe();

    await service.publish({
      name: 'vehicle.deleted',
      payload: { vehicleId: 'vehicle-id' },
      occurredAt: new Date(),
      version: 1,
    });

    expect(handler).not.toHaveBeenCalled();
  });
});
