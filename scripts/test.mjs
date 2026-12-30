import { createServer } from "node:http";
import { spawn } from "node:child_process";
import next from "next";

const port = 3101;
const app = next({ dev: false, hostname: "127.0.0.1", port });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise(resolve => server.listen(port, "127.0.0.1", resolve));

const runner = spawn(process.execPath, ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)], {
  stdio: "inherit",
});
runner.on("exit", async code => {
  server.closeAllConnections();
  server.close();
  await app.close();
  process.exit(code ?? 1);
});
runner.on("error", error => {
  console.error(error);
  process.exit(1);
});
