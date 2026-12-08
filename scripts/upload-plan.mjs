import { extname } from "node:path";

const immutablePrefix = "/_next/";
const failureBodyLimit = 200;
const ftpExtensions = new Set([".webp"]);

export function isImmutableAsset(remotePath) {
  return remotePath.startsWith(immutablePrefix);
}

export function isFtpAsset(remotePath) {
  return ftpExtensions.has(extname(remotePath).toLowerCase());
}

export function shouldSkipUpload(remotePath, previousManifest) {
  return isImmutableAsset(remotePath) && previousManifest.includes(remotePath);
}

export function retainedPaths(previousManifest, failedPaths) {
  return failedPaths.filter(
    (remotePath) => isImmutableAsset(remotePath) && previousManifest.includes(remotePath),
  );
}

export function stalePaths(previousManifest, uploaded, retained) {
  return previousManifest.filter(
    (remotePath) => !uploaded.has(remotePath) && !retained.has(remotePath),
  );
}

export function describeFailure(label, response) {
  const detail = response.body
    ?.toString("utf8")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, failureBodyLimit);

  return detail ? `${label} failed: HTTP ${response.status} (${detail})` : `${label} failed: HTTP ${response.status}`;
}
