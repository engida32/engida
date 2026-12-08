export function isImmutableAsset(remotePath: string): boolean;
export function isFtpAsset(remotePath: string): boolean;

export function shouldSkipUpload(remotePath: string, previousManifest: string[]): boolean;

export function retainedPaths(previousManifest: string[], failedPaths: string[]): string[];

export function stalePaths(
  previousManifest: string[],
  uploaded: Set<string>,
  retained: Set<string>,
): string[];

export function describeFailure(
  label: string,
  response: { status: number; body?: { toString(): string } },
): string;
