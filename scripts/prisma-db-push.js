const { spawnSync } = require("child_process");

const command = process.platform === "win32" ? "prisma.cmd" : "prisma";
const maxAttempts = 3;

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
  const result = spawnSync(command, ["db", "push"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.status === 0) {
    process.exit(0);
  }

  if (result.error) {
    console.error(result.error.message);
  }

  if (attempt < maxAttempts) {
    console.log(`\nPrisma db push failed. Retrying in 5 seconds (${attempt + 1}/${maxAttempts})...\n`);
    sleep(5000);
  }
}

process.exit(1);
