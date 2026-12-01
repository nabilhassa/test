const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

/** 890 → "8,90 €" */
export const euro = (cents: number) => eur.format(cents / 100);

/** 890 → "8,90" (menu style, without currency sign) */
export const price = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');
