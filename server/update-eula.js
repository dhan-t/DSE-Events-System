const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// 1. Grab the master version from package.json
const packageJson = require("./package.json");
const version = packageJson.version;

// 2. Grab the Git Hash (same as we did for Vite)
let commitHash = "unknown";
try {
  commitHash = execSync("git rev-parse --short HEAD").toString().trim();
} catch (error) {
  console.warn(
    "[Auto-EULA] Could not retrieve Git hash. Defaulting to 'unknown'.",
  );
}

// 3. Define the file paths
const templatePath = path.join(__dirname, "license.template.rtf");
const outputPath = path.join(__dirname, "license.rtf");

// 4. Read the template, inject BOTH variables, and save the final file
try {
  let rtfContent = fs.readFileSync(templatePath, "utf8");

  // Replace the placeholder tags
  rtfContent = rtfContent.replace(/\{\{VERSION\}\}/g, version);
  rtfContent = rtfContent.replace(/\{\{HASH\}\}/g, commitHash.toUpperCase());

  fs.writeFileSync(outputPath, rtfContent);
  console.log(
    `[Auto-EULA] Successfully stamped license.rtf -> Version: ${version} | Hash: ${commitHash.toUpperCase()}`,
  );
} catch (error) {
  console.error("[Auto-EULA] Error updating EULA:", error.message);
  process.exit(1);
}
