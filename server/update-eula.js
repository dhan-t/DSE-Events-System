const fs = require("fs");
const path = require("path");

// 1. Grab the master version from package.json
const packageJson = require("./package.json");
const version = packageJson.version;

// 2. Define the file paths
const templatePath = path.join(__dirname, "license.template.rtf");
const outputPath = path.join(__dirname, "license.rtf");

// 3. Read the template, inject the version, and save the final file
try {
  let rtfContent = fs.readFileSync(templatePath, "utf8");
  rtfContent = rtfContent.replace(/\{\{VERSION\}\}/g, version);
  fs.writeFileSync(outputPath, rtfContent);
  console.log(
    `[Auto-EULA] Successfully stamped license.rtf with Version ${version}`,
  );
} catch (error) {
  console.error("[Auto-EULA] Error updating EULA:", error.message);
  process.exit(1);
}
