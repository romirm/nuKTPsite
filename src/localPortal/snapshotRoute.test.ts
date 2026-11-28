import fs from "fs";
import { handleLocalMemberSnapshot } from "./snapshotMiddleware.mts";

vi.mock("fs", () => ({ default: { readFileSync: vi.fn() }, readFileSync: vi.fn() }));

test("snapshot route is served only to same-origin loopback demo requests", () => {
  const environment = { NODE_ENV: process.env.NODE_ENV, REACT_APP_PORTAL_DEMO: process.env.REACT_APP_PORTAL_DEMO };
  try {
    process.env.NODE_ENV = "development";
    process.env.REACT_APP_PORTAL_DEMO = "true";
    const request = (host = "localhost:3001", origin?: string, address = "127.0.0.1") => ({
      headers: { host, ...(origin ? { origin } : {}) },
      socket: { remoteAddress: address } as any,
    });
    const response = () => ({ statusCode: 200, setHeader: vi.fn(), end: vi.fn() });

    (fs.readFileSync as any).mockReturnValue('{"public_users":{"member":{"name":"Test Member"}}}');
    const allowed = response();
    handleLocalMemberSnapshot(request(), allowed);
    expect(allowed.end).toHaveBeenCalledWith('{"public_users":{"member":{"name":"Test Member"}}}');
    expect(allowed.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
    (fs.readFileSync as any).mockClear();

    for (const req of [
      request("evil.example:3001"),
      request("localhost:3001", "https://evil.example"),
      request("localhost:3001", undefined, "192.168.1.2"),
    ]) {
      const res = response();
      handleLocalMemberSnapshot(req, res);
      expect(res.statusCode).toBe(404);
    }

    process.env.REACT_APP_PORTAL_DEMO = "false";
    const disabled = response();
    handleLocalMemberSnapshot(request(), disabled);
    expect(disabled.statusCode).toBe(404);

    process.env.REACT_APP_PORTAL_DEMO = "true";
    process.env.NODE_ENV = "production";
    const production = response();
    handleLocalMemberSnapshot(request(), production);
    expect(production.statusCode).toBe(404);
    expect(fs.readFileSync).not.toHaveBeenCalled();
  } finally {
    for (const [key, value] of Object.entries(environment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
