export interface DomainEvent<TPayload extends Record<string, unknown>> {
  name: string;
  payload: TPayload;
  occurredAt: Date;
  version: number;
}
