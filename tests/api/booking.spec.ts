import { test, expect } from '../../src/fixtures/test';
import { buildBooking } from '../../src/data/factories';

test.describe('Booking API', () => {
  test('a new booking is created and can be read back unchanged', async ({ bookings }) => {
    const input = buildBooking();
    const created = await bookings.create(input);

    expect(created.booking).toEqual(input);
    expect(await bookings.get(created.bookingid)).toEqual(input);
  });

  test('a booking can be found by guest name', async ({ bookings }) => {
    const input = buildBooking();
    const { bookingid } = await bookings.create(input);

    const found = await bookings.list({ firstname: input.firstname, lastname: input.lastname });
    expect(found.map((b) => b.bookingid)).toContain(bookingid);
  });

  test('an authorised user can update a booking', async ({ bookings }) => {
    const { bookingid } = await bookings.create(buildBooking());
    const token = await bookings.token();
    const changes = buildBooking({ totalprice: 420, depositpaid: false, additionalneeds: 'Late checkout' });

    expect(await bookings.update(bookingid, changes, token)).toEqual(changes);
  });

  test('a partial update changes only the fields that were sent', async ({ bookings }) => {
    const original = buildBooking();
    const { bookingid } = await bookings.create(original);
    const token = await bookings.token();
    const changes = { totalprice: 275, additionalneeds: 'Airport pickup' };
    const expected = { ...original, ...changes };

    expect(await bookings.patch(bookingid, changes, token)).toEqual(expected);
    // Read it back: the response alone does not prove that the change was saved.
    expect(await bookings.get(bookingid)).toEqual(expected);
  });

  test('delete without a token is refused and the booking survives', async ({ bookings }) => {
    const { bookingid } = await bookings.create(buildBooking());

    const res = await bookings.deleteRaw(bookingid);
    expect(res.status()).toBe(403);
    expect((await bookings.getRaw(bookingid)).status()).toBe(200);
  });

  test('a deleted booking is gone', async ({ bookings }) => {
    const { bookingid } = await bookings.create(buildBooking());
    const token = await bookings.token();

    const res = await bookings.deleteRaw(bookingid, token);
    expect(res.status()).toBe(201); // Restful Booker answers 201 Created on delete
    expect((await bookings.getRaw(bookingid)).status()).toBe(404);
  });
});
