import { execFileSync } from 'node:child_process';

const DB_CONTAINER: string = process.env['E2E_DB_CONTAINER'] ?? 'radiofind-db-1';

const DB_NAME: string = process.env['E2E_DB_NAME'] ?? 'radiofind';

const setTrackStatus = (trackId: number, status: 'APPROVED' | 'REJECTED'): void => {
  if (!Number.isInteger(trackId)) {
    throw new Error(`invalid track id ${String(trackId)}`);
  }

  execFileSync('docker', [
    'exec',
    DB_CONTAINER,
    'psql',
    '-U',
    'postgres',
    '-d',
    DB_NAME,
    '-c',
    `UPDATE tracks SET status = '${status}' WHERE id = ${String(trackId)}`,
  ]);
};

export const approveTrack = (trackId: number): void => {
  setTrackStatus(trackId, 'APPROVED');
};

export const rejectTrack = (trackId: number): void => {
  setTrackStatus(trackId, 'REJECTED');
};

const TEST_EMAIL: RegExp = /^e2e-[a-z0-9-]+@example\.com$/;

export const publicIdOf = (email: string): string => {
  if (!TEST_EMAIL.test(email)) {
    throw new Error(`not a test account: ${email}`);
  }

  return execFileSync(
    'docker',
    [
      'exec',
      DB_CONTAINER,
      'psql',
      '-U',
      'postgres',
      '-d',
      DB_NAME,
      '-tAc',
      `SELECT public_id FROM users WHERE email = '${email}'`,
    ],
    { encoding: 'utf8' },
  ).trim();
};

export const promoteToModerator = (email: string): void => {
  if (!TEST_EMAIL.test(email)) {
    throw new Error(`not a test account: ${email}`);
  }

  execFileSync('docker', [
    'exec',
    DB_CONTAINER,
    'psql',
    '-U',
    'postgres',
    '-d',
    DB_NAME,
    '-c',
    `UPDATE users SET role = 'ADMIN' WHERE email = '${email}'`,
  ]);
};

const PUBLIC_ID: RegExp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const backdateAccountDeletion = (publicId: string, days: number): void => {
  if (!PUBLIC_ID.test(publicId) || !Number.isInteger(days)) {
    throw new Error(`invalid deleted account ${publicId} or age ${String(days)}`);
  }

  execFileSync('docker', [
    'exec',
    DB_CONTAINER,
    'psql',
    '-U',
    'postgres',
    '-d',
    DB_NAME,
    '-c',
    `UPDATE deleted_accounts SET deleted_at = now() - interval '${String(days)} days' WHERE public_id = '${publicId}'`,
  ]);
};

export const dismissOpenTestReports = (): void => {
  execFileSync('docker', [
    'exec',
    DB_CONTAINER,
    'psql',
    '-U',
    'postgres',
    '-d',
    DB_NAME,
    '-c',
    `UPDATE track_reports SET status = 'DISMISSED', closed_at = now()
     WHERE status = 'OPEN'
       AND reporter_id IN (SELECT id FROM users WHERE email ~ '${TEST_EMAIL.source}')`,
  ]);
};
