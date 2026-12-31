// Rules that connect partnerships with their members, families and visits.
import type { Family } from '../models/family.js';
import type { Partnership } from '../models/partnership.js';
import type { VisitRecord } from '../models/visitRecord.js';
import { ApiError } from '../utils/api.js';
import { findByIds, findRecords, getCollection, presentRecord, sortByText } from './records.js';

/** Maps each member or family id to the active partnership it belongs to. */
export async function findAssignments(field: 'companions' | 'families'): Promise<Map<string, string>> {
  const partnerships = await findRecords('partnerships', { active: true });
  return new Map(partnerships.flatMap(({ _id, ...ids }) => ids[field].map((id) => [id, _id.toHexString()])));
}

/** Rejects ids of members or families that do not exist. */
export async function checkReferences({ companions, families }: Pick<Partnership, 'companions' | 'families'>) {
  const [members, assigned] = await Promise.all([findByIds('members', companions), findByIds('families', families)]);
  if (members.length !== companions.length) throw new ApiError(400, 'A companion does not exist');
  if (assigned.length !== families.length) throw new ApiError(400, 'A family does not exist');
}

/**
 * Removes the families of an active partnership from all the others, because each family has a single
 * partnership. Runs after saving: if it fails, a family is assigned twice instead of to nobody.
 */
export async function releaseFromOthers({ _id, active, families }: Partnership): Promise<void> {
  if (!active || families.length === 0) return;
  await (await getCollection('partnerships')).updateMany(
    { _id: { $ne: _id }, active: true, families: { $in: families } },
    { $pull: { families: { $in: families } }, $set: { updatedAt: new Date() } },
  );
}

/** Removes a family from every partnership. Its visit reports stay, and keep its name. */
export async function releaseFamily({ _id, familyName }: Family): Promise<void> {
  const familyId = _id.toHexString();
  await (await getCollection('partnerships')).updateMany(
    { families: familyId },
    { $pull: { families: familyId }, $set: { updatedAt: new Date() } },
  );
  await (await getCollection('visits')).updateMany({ familyId }, { $set: { familyName } });
}

/** Removes a member from every partnership. One left without companions becomes inactive. */
export async function releaseMember(memberId: string): Promise<void> {
  const partnerships = await getCollection('partnerships');
  await partnerships.updateMany(
    { companions: memberId },
    { $pull: { companions: memberId }, $set: { updatedAt: new Date() } },
  );
  await partnerships.updateMany({ companions: { $size: 0 }, active: true }, { $set: { active: false } });
}

/** Adds names, photos and the visits of one month, which is what the screens show. */
export async function presentPartnerships(partnerships: Partnership[], period: { month: number; year: number }) {
  const [members, families, visits] = await Promise.all([
    findByIds('members', partnerships.flatMap(({ companions }) => companions)),
    findByIds('families', partnerships.flatMap((partnership) => partnership.families)),
    findRecords('visits', { ...period, partnershipId: { $in: partnerships.map(({ _id }) => _id.toHexString()) } }),
  ]);
  const memberById = new Map(members.map((member) => [member._id.toHexString(), member]));
  const familyById = new Map(families.map((family) => [family._id.toHexString(), family]));
  const visitByKey = new Map(visits.map((visit) => [`${visit.partnershipId}/${visit.familyId}`, visit]));

  const presented = partnerships.map(async (partnership) => {
    const { id, ...fields } = await presentRecord(partnership);
    const companions = await Promise.all(
      fields.companions.flatMap((memberId) => memberById.get(memberId) ?? []).map(async (member) => {
        const { id, name, photoUrl } = { photoUrl: undefined, ...(await presentRecord(member)) };
        return { id, name, photoUrl };
      }),
    );
    const assigned = await Promise.all(
      fields.families.flatMap((familyId) => familyById.get(familyId) ?? []).map(async (family) => {
        const { id: familyId, familyName, address, photoUrl } = {
          photoUrl: undefined,
          ...(await presentRecord(family)),
        };
        const visit = visitByKey.get(`${id}/${familyId}`);
        return { id: familyId, familyName, address, photoUrl, visit: visit ? await presentRecord(visit) : null };
      }),
    );
    const visited = assigned.filter(({ visit }) => visit?.visitedAt).length;
    const progress = assigned.length > 0 ? Math.round((visited / assigned.length) * 100) : 0;
    return { ...fields, id, companions, families: assigned, progress };
  });
  return sortByText(await Promise.all(presented), ({ companions }) => companions[0]?.name ?? '');
}

/** Creates or updates one partnership's report on one family for one month. */
export async function saveVisit(visit: Omit<VisitRecord, '_id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  const { partnershipId, familyId, month, year, ...report } = visit;
  const now = new Date();
  await (await getCollection('visits')).updateOne(
    { partnershipId, familyId, month, year },
    { $set: { ...report, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  );
}
