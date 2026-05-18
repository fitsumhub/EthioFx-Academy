/* Cross-platform preinstall: drop foreign lockfiles; require pnpm as installer. */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
for (const name of ["package-lock.json", "yarn.lock"]) {
  try {
    fs.unlinkSync(path.join(root, name));
  } catch {
    /* ignore */
  }
}

const ua = process.env.npm_config_user_agent || "";
if (!ua.includes("pnpm")) {
  console.error(
    "This workspace installs with pnpm.\n" +
      "  • If pnpm is installed: pnpm install\n" +
      "  • Otherwise (no global pnpm): npm run bootstrap",
  );
  process.exit(1);
}
