/**
 * Security Rules Adversarial Test Specification (Dirty Dozen)
 * Run against Firebase Local Emulator Suite when available.
 */
export const dirtyDozenSecurityCases = [
  { id: 1, name: 'Unauthenticated product create', path: 'products/p1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Non-admin settings overwrite', path: 'settings/main', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified admin email spoof on categories', path: 'categories/c1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection on reservation', path: 'reservations/r1', operation: 'create', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Status shortcutting on reservation create', path: 'reservations/r1', operation: 'create', payload: { status: 'confirmed' }, expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Forged timestamp on reservation create', path: 'reservations/r1', operation: 'create', payload: { createdAt: '2020-01-01' }, expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Public PII list scraping on reservations', path: 'reservations', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Public PII list scraping on contactMessages', path: 'contactMessages', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Privilege escalation creating admin record', path: 'admins/attacker', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Resource poisoning oversized string or bad ID', path: 'contactMessages/bad/id', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Negative price injection on product', path: 'products/p1', operation: 'create', payload: { price: -50 }, expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Immutable createdAt tampering on product update', path: 'products/p1', operation: 'update', expected: 'PERMISSION_DENIED' }
];
