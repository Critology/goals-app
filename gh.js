// ===== GitHub Contents API layer — private repo critology/goals-data =====
// The PAT is entered once in Settings and stored in localStorage on this device.
// It never appears in the public repo code; api.github.com allows CORS from Pages.
const GH = (() => {
  const OWNER = "critology";
  const REPO = "goals-data";
  const BRANCH = "main";
  const API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  const TOKEN_KEY = "gh_token";

  const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
  const setToken = (t) => localStorage.setItem(TOKEN_KEY, (t || "").trim());
  const clearToken = () => localStorage.removeItem(TOKEN_KEY);
  const hasToken = () => !!getToken();

  function headers() {
    return {
      Authorization: "Bearer " + getToken(),
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
  }

  async function req(path, opts = {}) {
    const r = await fetch(API + path, { ...opts, headers: { ...headers(), ...(opts.headers || {}) } });
    if (r.status === 401) throw new Error("GitHub rejected the token — re-enter it in Settings");
    if (r.status === 403) {
      const j = await r.json().catch(() => null);
      throw new Error((j && j.message) || "GitHub forbidden (rate limit or wrong permissions)");
    }
    return r;
  }

  const encPath = (p) => p.split("/").map(encodeURIComponent).join("/");

  // Returns {text, sha} or null when the file does not exist.
  async function getFile(path) {
    const r = await req("/contents/" + encPath(path) + "?ref=" + BRANCH);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("Could not read " + path + " (HTTP " + r.status + ")");
    const j = await r.json();
    return { text: decodeB64(j.content), sha: j.sha };
  }

  // All blob paths on main.
  async function listTree() {
    const r = await req("/git/trees/" + BRANCH + "?recursive=1");
    if (!r.ok) throw new Error("Could not list repo (HTTP " + r.status + ")");
    const j = await r.json();
    return (j.tree || []).filter((t) => t.type === "blob").map((t) => t.path);
  }

  // Create or update a file (UTF-8 text). SHA is fetched automatically.
  async function putFile(path, text, message, original) {
    // When supplied, use the revision the user actually edited.
    const cur = original === undefined ? await getFile(path) : original;
    const sha = cur?.sha;
    const body = { message, branch: BRANCH, content: encodeB64(text) };
    if (sha) body.sha = sha;
    const r = await req("/contents/" + encPath(path), { method: "PUT", body: JSON.stringify(body) });
    if (!r.ok) {
      const j = await r.json().catch(() => null);
      throw new Error("Could not save " + path + ": " + ((j && j.message) || "HTTP " + r.status));
    }
    return r.json();
  }

  async function deleteFile(path, message) {
    const cur = await getFile(path);
    if (!cur) return false;
    const r = await req("/contents/" + encPath(path), {
      method: "DELETE",
      body: JSON.stringify({ message, branch: BRANCH, sha: cur.sha }),
    });
    if (!r.ok) throw new Error("Could not delete " + path + " (HTTP " + r.status + ")");
    return true;
  }

  function encodeB64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + CH, bytes.length)));
    }
    return btoa(bin);
  }

  function decodeB64(b64) {
    const bin = atob((b64 || "").replace(/\n/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  return { OWNER, REPO, BRANCH, getToken, setToken, clearToken, hasToken,
           getFile, listTree, putFile, deleteFile, encodeB64, decodeB64 };
})();
