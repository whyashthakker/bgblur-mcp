import { readFileSync } from "node:fs";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";

export const WORKSPACE_URI = "ui://bgblur/workspace-v1.html";

// ChatGPT ignores the MCP-spec `ui.csp` field entirely and only extends its
// iframe CSP from `openai/widgetCSP` (confirmed from PostHog's published
// ChatGPT app source, services/mcp/src/resources/ui-apps.ts). Both keys must
// be declared — on the resource registration itself and on every content
// response — or the workspace iframe has no allowance to load these domains
// in ChatGPT, even though Claude (which does read `ui.csp`) renders fine.
const CONNECT_DOMAINS = ["https://mcp.bgblur.com", "https://www.bgblur.com"];
const RESOURCE_DOMAINS = ["https://cdn.bgblur.com", "https://www.bgblur.com"];
const WORKSPACE_META = {
  ui: { prefersBorder: true, csp: { connectDomains: CONNECT_DOMAINS, resourceDomains: RESOURCE_DOMAINS } },
  "openai/widgetCSP": { connect_domains: CONNECT_DOMAINS, resource_domains: RESOURCE_DOMAINS },
};

export function registerWorkspace(server: McpServer) {
  registerAppResource(server, "BGBlur workspace", WORKSPACE_URI, {
    description: "Interactive media processing workspace",
    mimeType: RESOURCE_MIME_TYPE,
    _meta: WORKSPACE_META,
  }, async () => {
    let script: string;
    try {
      script = readFileSync(new URL("../dist/widget.js", import.meta.url), "utf8").replace(/<\/script/gi, "<\\/script");
    } catch (error) {
      throw new Error(
        `BGBlur workspace bundle is unavailable: ${error instanceof Error ? error.message : String(error)}`
      );
    }
    return { contents: [{
      uri: WORKSPACE_URI,
      mimeType: RESOURCE_MIME_TYPE,
      text: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BGBlur Workspace</title><div id="root"></div><script>${script}</script></html>`,
      _meta: WORKSPACE_META,
    }] };
  });

  registerAppTool(server, "open_bgblur_workspace", {
    title: "Open BGBlur Workspace",
    description: "Open the interactive BGBlur media workspace in ChatGPT. Use this when the user wants to upload or choose media and adjust processing settings visually. Existing processing tools can also be called directly without opening the workspace.",
    inputSchema: { media_url: z.string().url().optional(), media_type: z.enum(["image", "video"]).optional() },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { ui: { resourceUri: WORKSPACE_URI }, "openai/outputTemplate": WORKSPACE_URI },
  }, async ({ media_url, media_type }) => ({
    structuredContent: { media_url: media_url ?? null, media_type: media_type ?? null },
    content: [{ type: "text", text: "BGBlur workspace is ready. The user can choose an operation and process media in the interactive panel." }],
  }));
}
