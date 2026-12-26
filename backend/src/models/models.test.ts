// Tests for the validation rules of each model.
import { describe, expect, it } from 'vitest';
import { familySchema } from './family.js';
import { memberSchema } from './member.js';
import { partnershipSchema } from './partnership.js';
import { userSchema } from './user.js';
import { visitRecordSchema } from './visitRecord.js';

const idA = 'a'.repeat(24);
const idB = 'b'.repeat(24);
const family = { familyName: 'Pérez Gómez', membersCount: 4, address: 'Av. Reforma 124', zoneId: 'centro' };
const visit = {
  partnershipId: idA,
  familyId: idB,
  month: 12,
  year: 2026,
  checklist: { scriptureReading: true, prayer: false, homeEvening: false, templeAttendance: false },
};

describe('user', () => {
  it('normalizes the email', () => {
    const user = userSchema.parse({ name: ' Ana ', email: ' Ana@Example.com ', role: 'manager' });
    expect(user).toEqual({ name: 'Ana', email: 'ana@example.com', role: 'manager' });
  });

  it('rejects roles without app access', () => {
    expect(userSchema.safeParse({ name: 'Ana', email: 'a@b.co', role: 'member' }).success).toBe(false);
  });
});

describe('member', () => {
  it('needs only a name', () => {
    expect(memberSchema.parse({ name: 'Carlos Mendoza' })).toEqual({ name: 'Carlos Mendoza' });
  });

  it.each(['role', 'password', '_id'])('rejects the unknown field %s', (field) => {
    expect(memberSchema.safeParse({ name: 'Carlos', [field]: 'x' }).success).toBe(false);
  });
});

describe('family', () => {
  it('accepts the form fields and defaults notes', () => {
    expect(familySchema.parse({ ...family, phone: '55 1234 5678' })).toMatchObject({ notes: '', phone: '55 1234 5678' });
  });

  it.each([
    ['a blank name', { familyName: '  ' }],
    ['zero members', { membersCount: 0 }],
    ['a fractional member count', { membersCount: 2.5 }],
    ['letters in the phone', { phone: 'call me now' }],
    ['latitude without longitude', { latitude: 19.4 }],
    ['a photo link', { photoName: 'https://example.com/a.jpg' }],
    ['a photo path', { photoName: '../secret.jpg' }],
  ])('rejects %s', (_case, change) => {
    expect(familySchema.safeParse({ ...family, ...change }).success).toBe(false);
  });
});

describe('partnership', () => {
  it('starts active and without families', () => {
    expect(partnershipSchema.parse({ companions: [idA, idB], zoneId: 'norte' })).toMatchObject({ families: [], active: true });
  });

  it.each([
    ['a single companion', [idA]],
    ['the same companion twice', [idA, idA.toUpperCase()]],
    ['an invalid id', [idA, 'p1']],
  ])('rejects %s', (_case, companions) => {
    expect(partnershipSchema.safeParse({ companions, zoneId: 'norte' }).success).toBe(false);
  });
});

describe('visit record', () => {
  it('is not visited by default', () => {
    expect(visitRecordSchema.parse(visit).visitedAt).toBeNull();
  });

  it('reads the visit date', () => {
    const { visitedAt } = visitRecordSchema.parse({ ...visit, visitedAt: '2026-12-26T18:00:00Z' });
    expect(visitedAt).toEqual(new Date('2026-12-26T18:00:00Z'));
  });

  it.each([{ month: 13 }, { visitedAt: 'yesterday' }, { checklist: { prayer: true } }])('rejects %j', (change) => {
    expect(visitRecordSchema.safeParse({ ...visit, ...change }).success).toBe(false);
  });
});
