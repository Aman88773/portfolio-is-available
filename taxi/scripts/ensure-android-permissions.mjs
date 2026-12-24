import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const manifestPath = resolve(import.meta.dirname, "../android/app/src/main/AndroidManifest.xml");
const original = await readFile(manifestPath, "utf8");
const permissions = [
  "android.permission.ACCESS_FINE_LOCATION",
  "android.permission.ACCESS_COARSE_LOCATION"
];
const missing = permissions.filter((permission) => !original.includes(`android:name="${permission}"`));
if (missing.length > 0) {
  if (!original.includes("</manifest>")) throw new Error("Invalid Android manifest");
  const additions = missing.map((permission) => `    <uses-permission android:name="${permission}" />`).join("\n");
  await writeFile(manifestPath, original.replace("</manifest>", `${additions}\n</manifest>`));
}
