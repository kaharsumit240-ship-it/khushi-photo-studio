# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Verified Email & Revocation Check | `src/middleware/auth.ts` | 36 | Firebase ID tokens were checked for signature and presence of an email claim without checking token revocation or `email_verified === true`. | Medium | Fixed | Switched to `verifyIdToken(token, true)` and enforced `decodedToken.email_verified === true` before syncing roles or allowing admin access. |
| Public Booking Rate Limit & Input Validation | `server.ts` | 147 | The unauthenticated booking endpoint accepted unlimited submissions per IP and only checked non-empty date strings. | Medium | Fixed | Added per-IP sliding-window rate limiting (max 8 requests per 10 minutes), `YYYY-MM-DD` date format validation, 10–15 digit phone validation, and control-character stripping. |
| Image URL Traversal & Private Host Guard | `server.ts` | 88 | `isSafeImageUrl` allowed relative `/assets/` paths without `..` normalization and allowed external `http(s):` URLs without blocking loopback or private metadata hosts. | Medium | Fixed | Blocked `..` traversal, normalized asset paths with `path.posix.normalize`, blocked private/loopback/link-local hosts, and added matching URL scheme guards in `src/components/ResilientImage.tsx`. |
| Security Headers, No-Cache & Admin PUT Validation | `server.ts` | 114 | Admin/auth API responses lacked explicit `no-store` cache headers, and `PUT` handlers could overwrite required fields with empty strings when omitted. | Low | Fixed | Added `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` on `/api/admin` and `/api/auth`, and required validated fields + category allowlists on all admin `POST`/`PUT` routes. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Database Credentials & Secrets | `src/db/index.ts`, `src/lib/firebase-admin.ts` | PostgreSQL credentials (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`) and Firebase Admin initialization stay strictly on the server and are never sent to the browser. |
| Customer PII Isolation | `server.ts`, `src/db/studio.ts` | Public `/api/public/studio` returns only studio settings, services, packages, and gallery items; customer bookings (`bookings` table) are accessible only through authenticated Admin endpoints protected by `requireAuth` and `requireAdmin`. |
| Parameterized SQL Queries | `src/db/studio.ts`, `src/db/users.ts` | All reads, inserts, updates, and deletes use Drizzle ORM parameterized query builders with zero raw SQL string interpolation. |
| Safe Rendering & Client Sessions | `src/components/ResilientImage.tsx`, `src/pages/AdminDashboardPage.tsx` | React JSX safe text bindings prevent raw HTML injection (`dangerouslySetInnerHTML` is never used), and Admin Firebase ID tokens are kept in memory rather than `localStorage`. |

## PoC Verification

### Unverified or Revoked Token Access to Admin Customer Bookings

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Token Revocation & Verified-Email Check |
| Impact | Medium |
| Affected File | `src/middleware/auth.ts:36` |
| Test Scenario | `GET /api/admin/overview` called with a Firebase ID token where `email_verified` is `false` or the token has been revoked. |

#### How It Was Fixed
Updated `requireAuth` in `src/middleware/auth.ts` to call `adminAuth.verifyIdToken(token, true)` (enabling revocation checking) and explicitly require `decodedToken.email_verified === true` before creating/reading user records or passing control to `requireAdmin`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request reaches `GET /api/admin/overview` in `server.ts:207` and enters `requireAuth`. | `Authorization: Bearer <token>` extracted |
| 2 | `src/middleware/auth.ts:36` calls `adminAuth.verifyIdToken(token, true)` and checks `decodedToken.email_verified !== true` at line 37. | Revoked or unverified token rejected |
| 3 | Lines 38–41 return HTTP `401 Unauthorized` before `getOrCreateUser` or `getAdminOverview` runs. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Only non-revoked tokens with verified email claims can authenticate, and only the authorized studio admin email receives admin role access to customer bookings.

### Path Traversal / Private Network URL in Gallery & Service Media Fields

#### Summary
| Field | Value |
|---|---|
| Issue Type | Path Traversal & Internal Network URL Validation |
| Impact | Medium |
| Affected File | `server.ts:88` |
| Test Scenario | `POST /api/admin/gallery` submitted with `imageUrl: "/assets/../secret.txt"` or `"http://169.254.169.254/latest/meta-data/"` or `"javascript:alert(1)"`. |

#### How It Was Fixed
`isSafeImageUrl` in `server.ts` rejects any `..` sequence, normalizes `/assets/` and `/src/assets/` paths with `path.posix.normalize`, restricts external URLs to `http:` / `https:`, and blocks loopback, private IPv4 ranges, and metadata endpoints via `isPrivateOrLocalHost`. `src/components/ResilientImage.tsx:11` enforces the same URL scheme safety before rendering `<img>`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives at `POST /api/admin/gallery` (`server.ts:600`). | `imageUrl` cleaned via `cleanText` |
| 2 | `server.ts:627` invokes `isSafeImageUrl(imageUrl)` (`server.ts:88`), which rejects `..` and private/metadata hosts via `isPrivateOrLocalHost` (`server.ts:66`). | Unsafe path/host blocked |
| 3 | Handler returns HTTP `400` (`Invalid gallery item, category, or image URL.`) without writing to PostgreSQL. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Traversal paths, `javascript:`/`data:` URIs, and internal network addresses are rejected at the API boundary and guarded on the client before rendering.

### Automated Booking Flood & Malformed Date Input

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Rate Limit & Strict Input Format Validation |
| Impact | Medium |
| Affected File | `server.ts:147` |
| Test Scenario | Repeated `POST /api/public/bookings` flood (>8 requests in 10 minutes) or malformed `eventDate: "invalid-date"` payload. |

#### How It Was Fixed
Added an in-memory per-IP sliding-window rate limiter (`isBookingRateLimited`, max 8 submissions per 10 minutes) and enforced strict `YYYY-MM-DD` date validation plus 10–15 digit phone validation on `POST /api/public/bookings`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request hits `POST /api/public/bookings` (`server.ts:147`). | Rate limiter evaluates client IP |
| 2 | Requests above 8 in 10 minutes hit line 149 (`return res.status(429)`); malformed dates hit `isValidIsoDate` at line 172 (`return res.status(400)`). | Excess or malformed input rejected |
| 3 | Only validated requests reach `createPublicBooking` (`server.ts:182`). | **Handled Safely** |

#### Conclusion
**Fix Verified** - Public booking spam bursts and malformed inputs are blocked cleanly before reaching PostgreSQL.
