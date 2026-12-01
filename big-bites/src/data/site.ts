// Restaurant info. Change texts, hours and order settings here.

export const site = {
  name: 'Big Bites',
  fullName: 'Big Bites Kitchen',
  slogan: 'Good food. Bigger mood.',
  tagline: ['Wraps', 'Burger', 'Bowls', 'More'],
  established: 2026,

  address: {
    street: 'Bahnhof 1',
    note: 'direkt im Bahnhof',
    zip: '21481',
    city: 'Lauenburg',
  },
  phone: '04153 5751007',
  phoneHref: 'tel:+4941535751007',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bahnhof+1+21481+Lauenburg',

  // Opening hours. 0 = Sunday … 6 = Saturday. Times in 24h "HH:MM".
  hours: {
    label: 'Montag – Sonntag',
    open: '15:00',
    close: '23:00',
    days: [0, 1, 2, 3, 4, 5, 6],
  },
  timeZone: 'Europe/Berlin',
};

// Order settings. Amounts are in cents (890 = 8,90 €).
export const orderSettings = {
  pickupDiscountPercent: 10,

  // TODO (owner): delivery fee, minimum order and delivery area are not decided yet.
  // 0 = not shown on the site.
  deliveryFee: 0,
  minOrderDelivery: 0,

  // TODO (owner): confirm these preparation times (minutes).
  prepMinutesPickup: 20,
  prepMinutesDelivery: 45,
  slotStepMinutes: 15,

  // Until online payment and the Kasse are connected, orders are NOT sent anywhere.
  demoMode: true,
};
