// Typed client for the backend API. Every screen reads and saves its data through here.

/** Month that visit reports belong to. */
export interface Period {
  month: number;
  year: number;
}

/** Fields that the API adds to every saved record. */
interface Saved {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/** Records store photoName; photoUrl is a link to the photo that expires after 1 hour. */
interface WithPhoto {
  photoName?: string;
  photoUrl?: string;
}

export interface UserInput {
  name: string;
  email: string;
  phone?: string;
  photoName?: string;
}
export type User = UserInput & Saved & WithPhoto & { role: 'admin' | 'manager' };

export interface MemberInput {
  name: string;
  phone?: string;
  zoneId?: string;
  photoName?: string;
}
export type Member = MemberInput & Saved & WithPhoto & { partnershipId: string | null };

export interface FamilyInput {
  familyName: string;
  headOfHousehold?: string;
  membersCount: number;
  phone?: string;
  address: string;
  zoneId: string;
  latitude?: number;
  longitude?: number;
  photoName?: string;
  notes?: string;
  urgentReason?: string;
}
export type Family = FamilyInput &
  Saved &
  WithPhoto & { partnershipId: string | null; status: 'assigned' | 'unassigned' };

export interface Checklist {
  scriptureReading: boolean;
  prayer: boolean;
  homeEvening: boolean;
  templeAttendance: boolean;
}
export interface VisitInput extends Period {
  partnershipId: string;
  familyId: string;
  checklist: Checklist;
  notes: string;
  /** Null until the family is visited. */
  visitedAt: string | null;
}
export type Visit = VisitInput & Saved;

export interface PartnershipInput {
  companions: string[];
  families: string[];
  zoneId: string;
  active: boolean;
}
export interface AssignedFamily {
  id: string;
  familyName: string;
  address: string;
  photoUrl?: string;
  /** The report of the requested month, if there is one. */
  visit: Visit | null;
}
export interface Partnership extends Saved {
  companions: { id: string; name: string; photoUrl?: string }[];
  families: AssignedFamily[];
  zoneId: string;
  active: boolean;
  /** Percentage of families visited in the requested month. */
  progress: number;
}

/** A request that failed. Status 0 means the server could not be reached. */
export class ApiError extends Error {
  readonly status: number;
  /** Names of the fields that the API rejected. */
  readonly fields: string[];

  constructor(status: number, message: string, fields: string[] = []) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

async function request<T>(method: string, path: string, data?: unknown): Promise<T> {
  // The browser sets the content type of forms itself, because it must include the boundary.
  const isForm = data instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/${path}`, {
      method,
      headers: data !== undefined && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: data === undefined || isForm ? data : JSON.stringify(data),
    });
  } catch {
    throw new ApiError(0, 'The server could not be reached');
  }
  if (response.status === 204) return undefined as T;
  // Gateways can answer with HTML, so an unreadable body counts as a failure too.
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    const fields = (body?.fields ?? []).map((item: { field: string }) => item.field);
    throw new ApiError(response.status, body?.error ?? 'Unexpected answer from the server', fields);
  }
  return body;
}

const query = (values: object) => {
  const defined = Object.entries(values).filter(([, value]) => value !== undefined);
  return new URLSearchParams(defined.map(([key, value]) => [key, String(value)])).toString();
};

export const api = {
  listUsers: () => request<User[]>('GET', 'users'),
  createUser: (data: UserInput) => request<User>('POST', 'users', data),
  updateUser: (id: string, data: UserInput) => request<User>('PUT', `users/${id}`, data),
  deleteUser: (id: string) => request<void>('DELETE', `users/${id}`),

  listMembers: () => request<Member[]>('GET', 'members'),
  createMember: (data: MemberInput) => request<Member>('POST', 'members', data),
  updateMember: (id: string, data: MemberInput) => request<Member>('PUT', `members/${id}`, data),
  deleteMember: (id: string) => request<void>('DELETE', `members/${id}`),

  listFamilies: () => request<Family[]>('GET', 'families'),
  createFamily: (data: FamilyInput) => request<Family>('POST', 'families', data),
  updateFamily: (id: string, data: FamilyInput) => request<Family>('PUT', `families/${id}`, data),
  /** Also erases the family's visit reports. */
  deleteFamily: (id: string) => request<void>('DELETE', `families/${id}`),

  listPartnerships: (period: Period) => request<Partnership[]>('GET', `partnerships?${query(period)}`),
  createPartnership: (data: PartnershipInput, period: Period) =>
    request<Partnership>('POST', `partnerships?${query(period)}`, data),
  /** Families added here leave their previous partnership. */
  updatePartnership: (id: string, data: PartnershipInput, period: Period) =>
    request<Partnership>('PUT', `partnerships/${id}?${query(period)}`, data),

  listVisits: (filter: Partial<Period> & { partnershipId?: string; familyId?: string } = {}) =>
    request<Visit[]>('GET', `visits?${query(filter)}`),
  /** Creates the report of the month, or replaces it. */
  saveVisit: (data: VisitInput) => request<Partnership>('POST', 'visits', data),

  uploadPhoto: (photo: File) => {
    const form = new FormData();
    form.append('photo', photo);
    return request<{ photoName: string; photoUrl: string }>('POST', 'upload', form);
  },
};
