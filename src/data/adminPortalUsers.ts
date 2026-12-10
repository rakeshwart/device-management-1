export type AdminPortalUserStatus = 'Active' | 'Pending' | 'Processing' | 'Error';

export type AdminPortalUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: AdminPortalUserStatus;
  lastLogin: string;
  trimbleCredits: boolean;
  licenses: string;
  licenseActionNeeded?: boolean;
  licensePendingMessage?: string;
};

const LICENSE_SAMPLE =
  'Trimble Construction One Estimating - Accubid Anywhere, Trimble Construction One Project Management - Spectrum, SketchUp Pro, Accubid, Trimble Connect';

const ROLES = ['User', 'License Admin', 'Secondary Account Owner'] as const;
const STATUSES: AdminPortalUserStatus[] = ['Active', 'Active', 'Active', 'Pending', 'Processing', 'Error'];

const FIRST_NAMES = [
  'Ava',
  'Noah',
  'Sofia',
  'Liam',
  'Mia',
  'Ethan',
  'Isabella',
  'Lucas',
  'Amelia',
  'Mason',
  'Harper',
  'Logan',
  'Evelyn',
  'Aiden',
  'Abigail',
  'Jackson',
  'Emily',
  'Sebastian',
  'Elizabeth',
  'Oliver',
  'Avery',
  'Henry',
  'Ella',
  'Alexander',
  'Scarlett',
  'Benjamin',
  'Grace',
  'Daniel',
  'Chloe',
  'Matthew',
  'Victoria',
  'Samuel',
  'Lily',
  'David',
  'Zoey',
  'Joseph',
  'Hannah',
  'Carter',
  'Nora',
  'Owen',
  'Riley',
  'Wyatt',
  'Layla',
  'John',
  'Penelope',
  'Dylan',
  'Lillian',
  'Levi',
  'Addison',
  'Isaiah',
] as const;

const LAST_NAMES = [
  'Nguyen',
  'Patel',
  'Johnson',
  'García',
  'Kim',
  'Anderson',
  'Martinez',
  'Brown',
  'Wilson',
  'Taylor',
  'Thomas',
  'Moore',
  'Jackson',
  'Martin',
  'Lee',
  'Pérez',
  'Thompson',
  'White',
  'Harris',
  'Clark',
  'Lewis',
  'Robinson',
  'Walker',
  'Young',
  'Allen',
  'King',
  'Wright',
  'Lopez',
  'Hill',
  'Scott',
  'Green',
  'Adams',
  'Baker',
  'Nelson',
  'Carter',
  'Mitchell',
  'Campbell',
  'Roberts',
  'Turner',
  'Phillips',
  'Evans',
  'Torres',
  'Parker',
  'Collins',
  'Edwards',
  'Stewart',
  'Flores',
  'Morris',
  'Murphy',
  'Cook',
] as const;

function emailForUser(firstName: string, lastName: string, index: number): string {
  const local = `${firstName}.${lastName}`
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '');
  return `${local}${index + 1}@nationalcontractor.com`;
}

function buildUser(index: number): AdminPortalUser {
  const status = STATUSES[index % STATUSES.length] ?? 'Active';
  const licenseActionNeeded = index === 3 || index === 7;
  const firstName = FIRST_NAMES[(index * 3) % FIRST_NAMES.length] ?? FIRST_NAMES[0];
  const lastName = LAST_NAMES[(index * 11 + 5) % LAST_NAMES.length] ?? LAST_NAMES[0];

  return {
    id: `admin-user-${index + 1}`,
    firstName,
    lastName,
    email: emailForUser(firstName, lastName, index),
    role: ROLES[index % ROLES.length] ?? 'User',
    status,
    lastLogin: `${((index % 28) + 1).toString().padStart(2, '0')} Sep`,
    trimbleCredits: index % 4 !== 2,
    licenses: licenseActionNeeded ? '' : LICENSE_SAMPLE,
    licenseActionNeeded,
    licensePendingMessage: licenseActionNeeded ? '2 licenses pending contract activation' : undefined,
  };
}

/** Admin Console users — Figma reference: node 331:38073 */
export const ADMIN_PORTAL_USERS: readonly AdminPortalUser[] = Array.from({ length: 100 }, (_, i) =>
  buildUser(i),
);

export const ADMIN_PORTAL_ACCOUNT_NAME = 'National Contractor Inc.';