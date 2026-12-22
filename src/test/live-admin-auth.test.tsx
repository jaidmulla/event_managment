import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '../context/AuthContext';

const sdk = vi.hoisted(() => ({
  getAdminAuth: vi.fn(() => ({})),
  onAuthStateChanged: vi.fn((_auth: unknown, callback: (user: unknown) => void) => {
    callback(null);
    return () => {};
  }),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(async () => {}),
  db: {},
  doc: vi.fn(),
  getDoc: vi.fn(),
}));

vi.mock('../lib/firebase', () => ({
  isFirebaseConfigured: true,
  isLocalPreviewAllowed: () => false,
  loadFirebase: async () => sdk,
}));

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;
const fakeUser = (admin = false) => ({
  uid: 'test-user',
  email: 'admin@example.test',
  displayName: 'Test',
  getIdTokenResult: vi.fn(async () => ({ claims: { admin } })),
});

describe('live admin authorization', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('admits an existing Firebase account registered as admin', async () => {
    sdk.signInWithEmailAndPassword.mockResolvedValue({ user: fakeUser() });
    sdk.getDoc.mockResolvedValue({ exists: () => true });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(() => result.current.signIn('admin@example.test', 'synthetic-password'));
    expect(result.current.user?.mode).toBe('firebase');
    expect(sdk.doc).toHaveBeenCalledWith(sdk.db, 'admins', 'test-user');
  });

  it('rejects and signs out ordinary Firebase users', async () => {
    sdk.signInWithEmailAndPassword.mockResolvedValue({ user: fakeUser() });
    sdk.getDoc.mockResolvedValue({ exists: () => false });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await expect(result.current.signIn('admin@example.test', 'synthetic-password')).rejects.toThrow('not authorized');
    });
    expect(result.current.user).toBeNull();
    expect(sdk.signOut).toHaveBeenCalled();
  });

  it('admits the explicit admin claim without reading the registry', async () => {
    sdk.signInWithEmailAndPassword.mockResolvedValue({ user: fakeUser(true) });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(() => result.current.signIn('admin@example.test', 'synthetic-password'));
    expect(result.current.user?.uid).toBe('test-user');
    expect(sdk.getDoc).not.toHaveBeenCalled();
  });
});
