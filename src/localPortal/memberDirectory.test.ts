import { subscribeMemberDirectory } from './memberDirectory';
import { onValue } from './database';
vi.mock('./database', () => ({ ref: (_: unknown, path: string) => path, onValue: vi.fn() }));

test('role changes immediately republish the directory and subscriptions are cleaned up', () => {
  const callbacks: Record<string, (snapshot: any) => void> = {}, stops: ReturnType<typeof vi.fn>[] = [];
  (onValue as any).mockImplementation((path: string, callback: (snapshot: any) => void) => { callbacks[path] = callback; const stop = vi.fn(); stops.push(stop); return stop; });
  const next = vi.fn(), error = vi.fn();
  const stop = subscribeMemberDirectory({}, next, error);
  callbacks['public_users']({ val: () => ({ me: { name: 'Member', role: 'Member' } }) });
  expect(next).toHaveBeenLastCalledWith({ me: { name: 'Member', role: 'Member' } });
  callbacks['allowed_users']({ val: () => ({ me: { role: 'Member' } }) });
  expect(next).toHaveBeenLastCalledWith({ me: { name: 'Member', role: 'Member' } });
  callbacks['allowed_users']({ val: () => ({ me: { role: 'Alumni' } }) });
  expect(next).toHaveBeenLastCalledWith({ me: { name: 'Member', role: 'Alumni' } });
  callbacks['public_users']({ val: () => ({ me: { name: 'Member', role: 'Member', workplace: 'Acme' } }) });
  expect(next).toHaveBeenLastCalledWith({ me: { name: 'Member', role: 'Alumni', workplace: 'Acme' } });
  stop();
  expect(stops.every(s => s.mock.calls.length === 1)).toBe(true);
  expect(error).not.toHaveBeenCalled();
});
