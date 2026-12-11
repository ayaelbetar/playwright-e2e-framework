/**
 * Small test-data factories. Each call returns fresh, unique data so tests
 * never depend on each other or on leftovers from a previous run.
 */
let counter = 0;
const unique = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;

export type Customer = { firstName: string; lastName: string; postalCode: string };

export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    firstName: 'Test',
    lastName: `User-${unique()}`,
    postalCode: '11511',
    ...overrides,
  };
}

export type BookingInput = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

const isoDate = (daysFromToday: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
};

export function buildBooking(overrides: Partial<BookingInput> = {}): BookingInput {
  return {
    firstname: 'Aya',
    lastname: `QA-${unique()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: isoDate(7), checkout: isoDate(10) },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
