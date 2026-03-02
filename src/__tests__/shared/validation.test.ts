import { describe, it, expect } from 'vitest';
import {
  uuidSchema,
  paginationSchema,
  sortSchema,
  searchSchema,
  includeSchema,
  listQuerySchema,
  temporalFilterSchema,
  addressSchema,
} from '../../shared/validation/common.schemas.js';

describe('uuidSchema', () => {
  it('accepts a valid UUID', () => {
    expect(() => uuidSchema.parse('9a804ddc-b884-457f-8fb4-da7e7bf87ec7')).not.toThrow();
  });

  it('rejects an invalid UUID', () => {
    expect(() => uuidSchema.parse('not-a-uuid')).toThrow();
  });
});

describe('paginationSchema', () => {
  it('accepts valid page and per_page', () => {
    const result = paginationSchema.parse({ page: 1, per_page: 50 });
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(50);
  });

  it('rejects per_page above 100', () => {
    expect(() => paginationSchema.parse({ per_page: 101 })).toThrow();
  });

  it('rejects non-positive page', () => {
    expect(() => paginationSchema.parse({ page: 0 })).toThrow();
  });

  it('makes all fields optional', () => {
    expect(() => paginationSchema.parse({})).not.toThrow();
  });
});

describe('sortSchema', () => {
  it('accepts an order field', () => {
    const result = sortSchema.parse({ order: '-created_at' });
    expect(result.order).toBe('-created_at');
  });

  it('makes order optional', () => {
    expect(() => sortSchema.parse({})).not.toThrow();
  });
});

describe('searchSchema', () => {
  it('accepts a search string', () => {
    const result = searchSchema.parse({ search: 'john doe' });
    expect(result.search).toBe('john doe');
  });
});

describe('includeSchema', () => {
  it('accepts an include string', () => {
    const result = includeSchema.parse({ include: 'attributes,tags' });
    expect(result.include).toBe('attributes,tags');
  });
});

describe('listQuerySchema', () => {
  it('merges all sub-schemas', () => {
    const result = listQuerySchema.parse({
      page: 2,
      per_page: 30,
      search: 'test',
      order: 'name',
      include: 'metadata',
    });
    expect(result).toMatchObject({
      page: 2,
      per_page: 30,
      search: 'test',
      order: 'name',
      include: 'metadata',
    });
  });

  it('accepts empty object', () => {
    expect(() => listQuerySchema.parse({})).not.toThrow();
  });
});

describe('temporalFilterSchema', () => {
  it('accepts lt syntax', () => {
    expect(temporalFilterSchema.parse('lt(2024-07-26)')).toBe('lt(2024-07-26)');
  });

  it('accepts gt syntax', () => {
    expect(temporalFilterSchema.parse('gt(2024-01-01T00:00:00.000000Z)')).toBeTruthy();
  });

  it('accepts between syntax', () => {
    expect(temporalFilterSchema.parse('between(2024-01-01,2024-06-01)')).toBeTruthy();
  });

  it('accepts undefined', () => {
    expect(temporalFilterSchema.parse(undefined)).toBeUndefined();
  });
});

describe('addressSchema', () => {
  it('accepts a full address', () => {
    const address = {
      type: 'Headquarter',
      country_code: 'BRA',
      country: 'Brasil',
      postal_code: '74453-440',
      state: 'Goiás',
      city: 'Goiânia',
      street: 'Av C-12',
      number: '19',
      neighborhood: 'Sudoeste',
      complement: 'Edifício Center',
    };
    const result = addressSchema.parse(address);
    expect(result.city).toBe('Goiânia');
  });

  it('accepts an empty object (all fields optional)', () => {
    expect(() => addressSchema.parse({})).not.toThrow();
  });
});
