import * as firebaseDatabase from "firebase/database";
import * as firebaseStorage from "firebase/storage";
import { get, onValue, push, ref, remove, set, update } from "./database";
import { getDownloadURL, uploadBytes } from "./storage";
import { createReadOnlyFirebase } from "./readOnly";

vi.mock("./config", () => ({ isReadOnlyLivePortal: true, isLocalPortalDemo: false }));
vi.mock("firebase/database", () => ({
  ref: vi.fn(() => ({ live: true })), child: vi.fn(), get: vi.fn(async () => "live snapshot"),
  onValue: vi.fn(() => () => {}), set: vi.fn(), update: vi.fn(), remove: vi.fn(), push: vi.fn(),
}));
vi.mock("firebase/storage", () => ({ uploadBytes: vi.fn(), getDownloadURL: vi.fn(async () => "live file URL") }));

beforeEach(() => {
  (firebaseDatabase.ref as any).mockReturnValue({ live: true });
  (firebaseDatabase.get as any).mockResolvedValue("live snapshot");
  (firebaseDatabase.onValue as any).mockReturnValue(() => {});
  (firebaseStorage.getDownloadURL as any).mockResolvedValue("live file URL");
});

test("live database reads and subscriptions pass through", async () => {
  const reference = ref({}, "public_users");
  expect(await get(reference)).toBe("live snapshot");
  const listener = vi.fn();
  expect(typeof onValue(reference, listener)).toBe("function");
  expect(firebaseDatabase.get).toHaveBeenCalledWith(reference);
  expect(firebaseDatabase.onValue).toHaveBeenCalledWith(reference, listener);
});

test("every database mutation is stopped before calling Firebase", async () => {
  const reference = ref({}, "public_users");
  await expect(set(reference, {})).rejects.toThrow("read-only");
  await expect(update(reference, {})).rejects.toThrow("read-only");
  await expect(remove(reference)).rejects.toThrow("read-only");
  expect(() => push(reference)).toThrow("read-only");
  for (const method of [firebaseDatabase.set, firebaseDatabase.update, firebaseDatabase.remove, firebaseDatabase.push]) {
    expect(method).not.toHaveBeenCalled();
  }
});

test("storage reads work but uploads never reach Firebase", async () => {
  expect(await getDownloadURL({})).toBe("live file URL");
  await expect(uploadBytes({}, new Blob())).rejects.toThrow("read-only");
  expect(firebaseStorage.uploadBytes).not.toHaveBeenCalled();
});

test("authentication is forwarded while all callable functions are blocked", async () => {
  const auth = { currentUser: { uid: "existing-member" } };
  const firebase = { auth: vi.fn(() => auth), functions: vi.fn() };
  const readOnlyFirebase = createReadOnlyFirebase(firebase);
  expect(readOnlyFirebase.auth()).toBe(auth);
  await expect(readOnlyFirebase.functions().httpsCallable()()).rejects.toThrow("disabled");
  expect(firebase.functions).not.toHaveBeenCalled();
});
