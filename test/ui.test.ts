import { describe, expect, it } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { registerWorkspace, WORKSPACE_URI } from "../src/ui.js";

describe("BGBlur workspace MCP integration", () => {
  it("advertises a render tool and serves its MCP Apps resource", async () => {
    const server = new McpServer({ name: "bgblur-test", version: "1" });
    registerWorkspace(server);
    const client = new Client({ name: "test", version: "1" });
    const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    try {
      const tools = await client.listTools();
      const renderTool = tools.tools.find((tool) => tool.name === "open_bgblur_workspace");
      expect(renderTool?._meta?.ui).toEqual({ resourceUri: WORKSPACE_URI });
      const result = await client.callTool({ name: "open_bgblur_workspace", arguments: { media_url: "https://example.com/photo.jpg", media_type: "image" } });
      expect(result.structuredContent).toMatchObject({ media_url: "https://example.com/photo.jpg", media_type: "image" });
      const resource = await client.readResource({ uri: WORKSPACE_URI });
      expect(resource.contents[0]?.mimeType).toBe("text/html;profile=mcp-app");
      expect("text" in resource.contents[0]! ? resource.contents[0].text : "").toContain("BGBlur Workspace");
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });
});
