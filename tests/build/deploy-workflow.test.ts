import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/deploy.yml", "utf8");
const htaccess = readFileSync("deploy/webdav/.htaccess", "utf8");
const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as {
  scripts: Record<string, string>;
};

function indexOf(text: string) {
  const index = workflow.indexOf(text);
  expect(index, text).toBeGreaterThanOrEqual(0);
  return index;
}

describe("deployment pipeline", () => {
  it("tests production output once and reuses it", () => {
    expect(packageJson.scripts.build).toBe("npm run build:prod");
    expect(packageJson.scripts["build:test"]).toBeUndefined();
    expect(packageJson.scripts["build:staging"]).toBeUndefined();
    expect(packageJson.scripts["test:build"]).toBe(
      "vitest run --config vitest.build.config.mts",
    );
    expect(packageJson.scripts["build:basepath"]).toBe(
      "rm -rf out && NEXT_PUBLIC_BASE_PATH=/engida NEXT_PUBLIC_SITE_URL=https://engida.devs.et NEXT_PUBLIC_ALLOW_INDEXING=true next build",
    );
    expect(packageJson.scripts["verify:basepath"]).toBe("node scripts/verify-basepath.mjs");
    expect(packageJson.scripts.check).toBe(
      "npm run lint && npm run typecheck && npm run test && npm run build:basepath && npm run verify:basepath && npm run build:prod && npm run test:build && npm run test:e2e",
    );
    expect(workflow).not.toContain("npm run build:test");
    expect(indexOf("npm run build:basepath")).toBeLessThan(indexOf("npm run verify:basepath"));
    expect(indexOf("npm run verify:basepath")).toBeLessThan(indexOf("npm run build:prod"));
    expect(indexOf("npm run build:prod")).toBeLessThan(indexOf("npm run test:build"));
    expect(indexOf("npm run test:build")).toBeLessThan(indexOf("npm run test:e2e"));
  });

  it("runs checks on pull requests and only publishes from non-PR runs", () => {
    expect(workflow).toContain("pull_request:");
    expect(workflow).toContain("if: github.event_name != 'pull_request'");
    expect(workflow).toContain("needs: test");
    expect(workflow).toContain("actions/download-artifact@");
    expect(workflow).toContain("name: portfolio-site");
  });

  it("checks out repository files used by the deploy job", () => {
    const deployJob = workflow.slice(indexOf("\n  deploy:"));
    expect(deployJob).toContain("permissions:");
    expect(deployJob).toContain("contents: read");
    expect(deployJob).toContain("actions/checkout@");
  });

  it("pins artifact actions that run on Node 24", () => {
    expect(workflow).toContain(
      "actions/upload-artifact@b7c566a772e6b6bfb58ed0dc250532a479d7789f # v6.0.0",
    );
    expect(workflow).toContain(
      "actions/download-artifact@37930b1c2abaa49bbe596cd826c3c89aef350131 # v7.0.0",
    );
  });

  it("ships web-server rules without cPanel PHP settings", () => {
    expect(htaccess).not.toMatch(/cPanel|php_value|php_flag|lsapi_module/);
    expect(htaccess).toContain("Options -Indexes");
    expect(htaccess).toContain("AddType image/webp .webp");
    expect(htaccess).toContain("ErrorDocument 404 /404.html");
  });

  it("deploys Pages before WebDAV and verifies the public domains", () => {
    expect(indexOf("actions/deploy-pages@")).toBeLessThan(indexOf("node scripts/deploy-webdav.mjs"));
    expect(indexOf("node scripts/deploy-webdav.mjs")).toBeLessThan(
      indexOf("deploy/webdav/.htaccess"),
    );
    expect(indexOf("deploy/webdav/.htaccess")).toBeLessThan(
      indexOf('node scripts/verify-deploy.mjs "https://engida.devs.et" --headers'),
    );
    expect(workflow).toContain("Verify GitHub Pages backup");
    expect(workflow).toContain('node scripts/verify-deploy.mjs "$DEPLOY_URL"');
  });

  it("uploads WebP assets and server rules over FTPS", () => {
    const start = indexOf("Upload WebP assets and .htaccess via FTPS");
    const end = indexOf('node scripts/verify-deploy.mjs "https://engida.devs.et" --headers');
    const step = workflow.slice(start, end);

    expect(step).toContain("find out -type f -name '*.webp'");
    expect(step).toContain("--ftp-create-dirs");
    expect(step).toContain("deploy/webdav/.htaccess");
  });
});
