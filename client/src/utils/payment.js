export const onlyDigits = (v) => v.replace(/\D/g, '');

export function formatCardNumber(v) {
  return onlyDigits(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(v) {
  const d = onlyDigits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function detectBrand(number) {
  const d = onlyDigits(number);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(d)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay';
  return null;
}

export function luhn(number) {
  const d = onlyDigits(number);
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return d.length > 0 && sum % 10 === 0;
}

export function cardNumberError(number) {
  const d = onlyDigits(number);
  if (!d) return 'Enter your card number.';
  if (!detectBrand(d)) return 'We accept Visa, Mastercard and RuPay cards.';
  if (d.length !== 16) return 'Card numbers have 16 digits.';
  if (!luhn(d)) return 'This card number looks wrong. Check the digits.';
  return '';
}

export function expiryError(v, now = new Date()) {
  if (!v) return 'Enter the expiry as MM/YY.';
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return 'Use the MM/YY format.';
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return 'Month must be between 01 and 12.';
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
    return 'This card has expired.';
  }
  return '';
}

export const cvvError = (v) => (/^\d{3}$/.test(v) ? '' : 'CVV is 3 digits.');
export const nameError = (v) => (v.trim().length >= 2 ? '' : 'Enter the name on the card.');

export function upiError(v) {
  if (!v.trim()) return 'Enter your UPI ID.';
  if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(v.trim())) return 'UPI IDs look like name@bank.';
  return '';
}

export const phoneError = (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10-digit mobile number.');
export const pinError = (v) => (/^[1-9]\d{5}$/.test(v) ? '' : 'PIN code has 6 digits.');
