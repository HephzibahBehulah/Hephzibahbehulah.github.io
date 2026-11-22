const existingTools = new Set(["#profile-hub", "#tree", "#terminal", "#genzBible", "#public-ai-agent"]);
function openExistingTool() {
  const accountCallback = new URLSearchParams(location.hash.slice(1)).has("access_token");
  if (existingTools.has(location.hash) || accountCallback) location.replace("/profile-tools.html" + location.search + location.hash);
}
window.addEventListener("hashchange", openExistingTool);
openExistingTool();
