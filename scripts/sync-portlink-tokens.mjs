#!/usr/bin/env node
// Thin consumer adapter. Transaction/rollback belongs to the canonical checkout.
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

if (!process.argv[2]) {
  console.error("usage: node scripts/sync-portlink-tokens.mjs <portlink-platform checkout>");
  process.exitCode = 2;
} else {
  try {
    const upstream = resolve(process.argv[2]);
    const config = { upstream, consumerRoot: fileURLToPath(new URL("..", import.meta.url)), paths: {
      vendor: "vendor/portlink-tokens",
      generator: "scripts/tokens-d14.mjs",
      parity: "scripts/check-ds-version.mjs",
      css: "vendor/tokens.d14.css",
    } };
    const action = process.argv[3];
    if (action === "--prepare-branch" || action === "--publish-branch") {
      const { prepareTokenBranch, publishTokenBranch } = await import(pathToFileURL(resolve(upstream, "scripts/lib/publish-portlink-tokens.mjs")));
      const publication = { ...config, branch: process.env.BRANCH, botName: process.env.BOT_NAME };
      if (action === "--prepare-branch") {
        const { pending, updated } = prepareTokenBranch(publication);
        console.log(`pending=${pending}\nupdated=${updated}`);
      }
      else console.log(`published=${publishTokenBranch(publication)}`);
    } else {
      if (action) throw new Error(`unknown action: ${action}`);
      const { syncPortlinkTokens } = await import(pathToFileURL(resolve(upstream, "scripts/lib/sync-portlink-tokens.mjs")));
      syncPortlinkTokens(config);
    }
  } catch (error) {
    console.error(`sync-portlink-tokens: ${error.message}`);
    process.exitCode = 1;
  }
}
