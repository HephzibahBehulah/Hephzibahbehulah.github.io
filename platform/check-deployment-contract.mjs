import fs from "node:fs";

const read = (file) => fs.readFileSync(file, "utf8");
const contract = JSON.parse(read("deployment/cloudflare-build.json"));
const wrangler = JSON.parse(read("wrangler.jsonc"));
const workflow = read(".github/workflows/platform-validation.yml");
const deployScript = read(contract.cloudflare.deployScript);
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

check(contract.cloudflare.productionBranch === "main", "Cloudflare production branch must remain main.");
check(contract.cloudflare.buildCommand === "node platform/release.mjs", "Cloudflare build command must run the verified release builder.");
check(contract.cloudflare.deployCommand === "node platform/cloudflare-build-deploy.mjs", "Cloudflare validation command must use the checked-in wrapper.");
check(contract.cloudflare.workerDeploymentOwner === "GitHub Actions", "GitHub Actions must be the only production Worker deploy owner.");
check(contract.cloudflare.cloudflareBuildsRole === "validation-only", "Cloudflare Workers Builds must remain validation-only.");
check(deployScript.includes("validation-only mode"), "Cloudflare build wrapper must identify itself as validation-only.");
check(!deployScript.includes("wrangler"), "Cloudflare Workers Builds must not deploy production Worker or assets.");
check(workflow.includes("npx wrangler deploy --var"), "GitHub Actions must perform the public Worker deploy.");
check(!wrangler.containers && !wrangler.durable_objects && !wrangler.migrations, "The public Worker must not declare private container state.");
check(wrangler.routes.every(route => !route.pattern.startsWith("admin")), "The public Worker must not claim an Admin hostname.");
if (errors.length) {
  for (const error of errors) console.error("DEPLOYMENT CONTRACT ERROR: " + error);
  process.exit(1);
}
console.log("Verified deployment contract: GitHub Actions is the sole production deploy writer; Cloudflare Workers Builds is validation-only.");