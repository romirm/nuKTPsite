import fs from "fs";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";

export function handleLocalMemberSnapshot(
  req: Pick<IncomingMessage, "headers" | "socket">,
  res: Pick<ServerResponse, "statusCode" | "setHeader" | "end">,
  snapshotPath = path.resolve(process.cwd(), ".local-portal/member-snapshot.json")
): void {
  const host = String(req.headers.host || "");
  const origin = req.headers.origin ? String(req.headers.origin) : undefined;
  const remoteAddress = req.socket?.remoteAddress || "";
  const localAddress = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);

  if (
    process.env["NODE_ENV"] !== "development" ||
    process.env["REACT_APP_PORTAL_DEMO"] !== "true" ||
    !localAddress ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    (origin && origin !== `http://${host}`)
  ) {
    res.statusCode = 404;
    res.end();
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  try {
    const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(snapshot));
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      res.statusCode = 204;
      res.end();
    } else {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "The local member snapshot could not be read." }));
    }
  }
}
