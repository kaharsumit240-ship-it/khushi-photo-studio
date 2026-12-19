import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import {
  getOrCreateUser,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_UID,
} from '../db/users.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  let decodedToken: DecodedIdToken;
  try {
    // Verify Firebase ID token cryptographically (RS256, aud, iss, exp, sub)
    // without requiring cross-project Identity Toolkit ADC permissions.
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired sign-in token' });
    return;
  }

  if (
    !decodedToken.uid ||
    !decodedToken.email ||
    decodedToken.email_verified !== true ||
    decodedToken.firebase?.sign_in_provider === 'anonymous'
  ) {
    res.status(401).json({
      error: 'Unauthorized: Verified Google account email required',
    });
    return;
  }

  try {
    const dbUser = await getOrCreateUser(decodedToken.uid, decodedToken.email);
    req.user = decodedToken;
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Database RBAC lookup failed during auth:', error);
    res.status(500).json({ error: 'Unable to verify account role at this time.' });
  }
};

export function isAuthorizedAdmin(req: AuthRequest): boolean {
  const tokenEmail = req.user?.email?.trim().toLowerCase() || '';
  const dbEmail = req.dbUser?.email?.trim().toLowerCase() || '';
  const isGoogleProvider =
    req.user?.firebase?.sign_in_provider === 'google.com';
  const isOwnerEmail =
    Boolean(PRIMARY_ADMIN_EMAIL) &&
    tokenEmail === PRIMARY_ADMIN_EMAIL &&
    dbEmail === PRIMARY_ADMIN_EMAIL;
  const isOwnerUid =
    !PRIMARY_ADMIN_UID || req.user?.uid === PRIMARY_ADMIN_UID;

  return Boolean(
    req.user &&
      req.user.email_verified === true &&
      isGoogleProvider &&
      req.dbUser &&
      req.dbUser.role === 'admin' &&
      isOwnerEmail &&
      isOwnerUid
  );
}

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({
      error: 'Forbidden: Only the authorized studio owner can make updates',
    });
    return;
  }
  next();
};
