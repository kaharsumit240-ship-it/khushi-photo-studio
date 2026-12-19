import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

export const PRIMARY_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'kaharsumit240@gmail.com'
)
  .trim()
  .toLowerCase();

export const PRIMARY_ADMIN_UID = (process.env.ADMIN_UID || '').trim();

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const isAdminEmail =
      Boolean(PRIMARY_ADMIN_EMAIL) && normalizedEmail === PRIMARY_ADMIN_EMAIL;
    const isAdminUidAllowed = !PRIMARY_ADMIN_UID || uid === PRIMARY_ADMIN_UID;

    // Enforce single-owner lock directly against the database:
    // if an admin record already exists for a different UID, never grant admin to another UID.
    const existingAdmins = await db
      .select({ uid: users.uid, email: users.email })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    const lockedOwnerUid =
      existingAdmins.length > 0 ? existingAdmins[0].uid : '';
    const matchesStoredOwner = !lockedOwnerUid || lockedOwnerUid === uid;

    const assignedRole =
      isAdminEmail && isAdminUidAllowed && matchesStoredOwner
        ? 'admin'
        : 'user';

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      if (current.email !== normalizedEmail || current.role !== assignedRole) {
        const updated = await db
          .update(users)
          .set({ email: normalizedEmail, role: assignedRole })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return current;
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        role: assignedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          role: assignedRole,
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to sync user profile:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}
