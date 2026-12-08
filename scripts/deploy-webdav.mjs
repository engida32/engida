import { readdir, readFile } from "node:fs/promises";
import { extname } from "node:path";
import { request as httpsRequest } from "node:https";
import {
  describeFailure,
  isFtpAsset,
  isImmutableAsset,
  retainedPaths,
  shouldSkipUpload,
  stalePaths,
} from "./upload-plan.mjs";

const baseUrl = (process.env.WEBDAV_URL || "").replace(/\/+$/, "");
const username = process.env.WEBDAV_USER || "";
const password = process.env.WEBDAV_PASSWORD || "";
const outDir = process.env.WEBDAV_OUT || "out";
const manifestPath = "/engida-manifest.json";
const requestTimeoutMs = 30_000;
const maxAttempts = 5;
const retryableStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);

if (!baseUrl.startsWith("https://")) {
  throw new Error("WEBDAV_URL must be an https:// URL");
}
if (!username || !password) {
  throw new Error("WEBDAV_USER and WEBDAV_PASSWORD are required");
}

const protectedPaths = [
  "/.ftpquota",
  "/.htaccess",
  "/.user.ini",
  "/.well-known/",
  "/cgi-bin/",
  "/php.ini",
];

const contentTypes = new Map([
  [".avif", "image/avif"],
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".pdf", "application/pdf"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webmanifest", "application/manifest+json"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
]);

const assetExtensions = new Set([
  ".avif",
  ".css",
  ".ico",
  ".jpeg",
  ".jpg",
  ".js",
  ".map",
  ".pdf",
  ".png",
  ".svg",
  ".webp",
  ".woff",
  ".woff2",
]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isProtected(remotePath) {
  return protectedPaths.some((protectedPath) => (
    protectedPath.endsWith("/")
      ? remotePath === protectedPath.slice(0, -1) || remotePath.startsWith(protectedPath)
      : remotePath === protectedPath
  ));
}

function request(method, remotePath, body, headers = {}) {
  const url = new URL(remotePath, `${baseUrl}/`);
  return new Promise((resolve, reject) => {
    const req = httpsRequest(
      url,
      {
        method,
        auth: `${username}:${password}`,
        headers: {
          ...(body ? { "Content-Length": String(body.length) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({ status: res.statusCode || 0, body: Buffer.concat(chunks) });
        });
      },
    );
    req.setTimeout(requestTimeoutMs, () => {
      req.destroy(new Error(`${method} ${remotePath} timed out after ${requestTimeoutMs}ms`));
    });
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

async function withRetry(label, operation) {
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await operation();
      if (!retryableStatuses.has(response.status)) return response;
      lastError = new Error(`${label} failed: HTTP ${response.status}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }

    if (attempt < maxAttempts) {
      await sleep(500 * 2 ** (attempt - 1));
    }
  }

  throw lastError || new Error(`${label} failed`);
}

async function uploadFile(remotePath, body, type) {
  const put = (contentType = type) => withRetry(
    `PUT ${remotePath}`,
    () => request("PUT", remotePath, body, { "Content-Type": contentType }),
  );
  let response = await put();

  if ([406, 409, 412].includes(response.status)) {
    await withRetry(`DELETE ${remotePath}`, () => request("DELETE", remotePath));
    response = await put();
  }

  // The host rejects some font payloads sent as font/woff2 with 406. The same
  // bytes are accepted as application/octet-stream, and the mirror keeps its
  // own Content-Type map for the header the server serves from.
  if (response.status === 406 && type !== "application/octet-stream") {
    await sleep(2000);
    response = await put("application/octet-stream");
  }

  if (![200, 201, 204].includes(response.status)) {
    throw new Error(describeFailure(`PUT ${remotePath}`, response));
  }
}

async function collectFiles(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name === ".DS_Store") continue;
    const relativePath = `${prefix}${entry.name}`;
    const absolutePath = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(absolutePath, `${relativePath}/`)));
    } else if (entry.isFile()) {
      files.push({ relativePath, absolutePath });
    }
  }

  return files;
}

async function readPreviousManifest() {
  const response = await withRetry("GET manifest", () => request("GET", manifestPath));
  if (response.status === 404) return [];
  if (response.status !== 200) {
    throw new Error(`Could not read remote manifest: HTTP ${response.status}`);
  }
  const parsed = JSON.parse(response.body.toString("utf8"));
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "string")) {
    throw new Error("Remote manifest is not a string array");
  }
  return parsed;
}

async function ensureCollection(remotePath) {
  const response = await withRetry(`MKCOL ${remotePath}`, () => request("MKCOL", remotePath));
  if (![201, 405].includes(response.status)) {
    throw new Error(`MKCOL ${remotePath} failed: HTTP ${response.status}`);
  }
}

function uploadRank(remotePath) {
  const extension = extname(remotePath).toLowerCase();
  if (extension === ".html") return 2;
  if (assetExtensions.has(extension) || remotePath.startsWith("/_next/")) return 0;
  return 1;
}

const localFiles = (await collectFiles(outDir))
  .filter(({ relativePath }) => relativePath !== "CNAME")
  .map((file) => ({ ...file, remotePath: `/${file.relativePath}` }))
  .sort((a, b) => uploadRank(a.remotePath) - uploadRank(b.remotePath) || a.remotePath.localeCompare(b.remotePath));

const directories = [...new Set(
  localFiles.flatMap(({ relativePath }) => {
    const parts = relativePath.split("/");
    return parts.slice(0, -1).map((_, index) => `/${parts.slice(0, index + 1).join("/")}`);
  }),
)].sort((a, b) => a.split("/").length - b.split("/").length);

for (const directory of directories) {
  await ensureCollection(directory);
}

const previousManifest = await readPreviousManifest();
const uploaded = new Set();
const failedImmutable = [];
const failures = [];
const webpFiles = localFiles.filter(({ remotePath }) => isFtpAsset(remotePath));
let uploadedCount = 0;
for (const file of localFiles) {
  if (shouldSkipUpload(file.remotePath, previousManifest)) {
    uploaded.add(file.remotePath);
    continue;
  }

  // The host rejects WebP PUTs with 406, so the workflow uploads them over FTPS.
  if (isFtpAsset(file.remotePath)) {
    uploaded.add(file.remotePath);
    continue;
  }

  const body = await readFile(file.absolutePath);
  const type = contentTypes.get(extname(file.remotePath).toLowerCase()) || "application/octet-stream";

  try {
    await uploadFile(file.remotePath, body, type);
    uploaded.add(file.remotePath);
    uploadedCount += 1;
  } catch (error) {
    if (!isImmutableAsset(file.remotePath)) throw error;
    failedImmutable.push(file.remotePath);
    failures.push(error instanceof Error ? error.message : String(error));
  }
}

// Keep previously published copies so stale cleanup cannot delete a working asset.
const retained = new Set(retainedPaths(previousManifest, failedImmutable));
const stale = stalePaths(previousManifest, uploaded, retained).filter((remotePath) => !isProtected(remotePath));

for (const remotePath of stale) {
  const response = await withRetry(`DELETE ${remotePath}`, () => request("DELETE", remotePath));
  if (![204, 404].includes(response.status)) {
    throw new Error(`DELETE ${remotePath} failed: HTTP ${response.status}`);
  }
}

const manifest = [...new Set([...uploaded, ...retained])].sort();
const manifestBody = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`);
await uploadFile(manifestPath, manifestBody, "application/json; charset=utf-8");

console.log(
  `Uploaded ${uploadedCount} files, left ${webpFiles.length} WebP files to FTPS, removed ${stale.length} stale files, and updated the manifest.`,
);

if (failures.length > 0) {
  console.error(`${failures.length} immutable asset(s) could not be uploaded:`);
  for (const failure of failures) console.error(`- ${failure}`);
  if (retained.size > 0) {
    console.error(`Kept ${retained.size} previously published immutable asset(s) in the manifest.`);
  }
  process.exitCode = 1;
}
