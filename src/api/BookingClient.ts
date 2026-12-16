import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';
import { BookingIdListSchema, BookingSchema, CreatedBookingSchema, TokenSchema } from './schemas';
import type { BookingInput } from '../data/factories';

/** Public demo credentials documented by Restful Booker. */
const ADMIN = { username: 'admin', password: 'password123' };

/**
 * Thin client over the Restful Booker API. Tests talk to this class, not to raw URLs,
 * so an endpoint change is fixed in one place.
 */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async token(): Promise<string> {
    const res = await this.request.post('/auth', { data: ADMIN });
    return (await parse(res, TokenSchema)).token;
  }

  async list(filters: Record<string, string> = {}) {
    const res = await this.request.get('/booking', { params: filters });
    return parse(res, BookingIdListSchema);
  }

  async create(input: BookingInput) {
    const res = await this.request.post('/booking', { data: input });
    return parse(res, CreatedBookingSchema);
  }

  async get(id: number) {
    const res = await this.request.get(`/booking/${id}`);
    return parse(res, BookingSchema);
  }

  async getRaw(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  async update(id: number, input: BookingInput, token: string) {
    const res = await this.request.put(`/booking/${id}`, { data: input, headers: { Cookie: `token=${token}` } });
    return parse(res, BookingSchema);
  }

  /** Partial update: sends only the given fields. The API should leave the others as they were. */
  async patch(id: number, changes: Partial<BookingInput>, token: string) {
    const res = await this.request.patch(`/booking/${id}`, { data: changes, headers: { Cookie: `token=${token}` } });
    return parse(res, BookingSchema);
  }

  async deleteRaw(id: number, token?: string) {
    return this.request.delete(`/booking/${id}`, { headers: token ? { Cookie: `token=${token}` } : {} });
  }
}

/** Checks the status, then validates the body against the schema so contract breaks fail loudly. */
async function parse<T extends z.ZodTypeAny>(res: APIResponse, schema: T): Promise<z.infer<T>> {
  expect(res.ok(), `${res.url()} returned ${res.status()}: ${await res.text()}`).toBeTruthy();
  const result = schema.safeParse(await res.json());
  if (!result.success) {
    throw new Error(`Contract broken for ${res.url()}:\n${result.error.message}`);
  }
  return result.data;
}
