import { Transform } from 'class-transformer';

export function NormalizarEmail() {
  return Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));
}
