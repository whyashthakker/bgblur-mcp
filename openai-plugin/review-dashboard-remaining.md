# OpenAI submission completion

The source package now contains the supported `Creativity` category, release
notes, exactly five positive and three negative review cases, public sample
media, and an OAuth MCP configuration. Upload the new version ZIP so the portal
imports these values.

## Dashboard-only items

1. Record and host a short, reviewer-accessible video of the connected app. It
   should show BGBlur OAuth login/approval, then one image operation, one video
   operation, job status, and credits. Put its public HTTPS URL in Review
   information as the demo recording URL. No recording URL is included in the
   package because there is no real recording to link yet.
2. Add a dedicated BGBlur reviewer account in the secure reviewer-credentials
   form. Include the login URL and steps to reach the OAuth approval page. Keep
   usable credits and sample jobs available during review. Never put these
   credentials in the ZIP.
3. In MCPs, reconnect or rescan `https://mcp.bgblur.com/mcp` after the server
   deployment is healthy. Confirm the discovered tools and annotations, then
   complete any annotation justification fields using
   `review-annotation-justifications.md`.
4. Complete the dashboard policy attestations and submit for review.

The MCP server's domain challenge is configured on `mcp.bgblur.com`; domain
verification is completed in the MCP connection drawer, not by hosting the
challenge on the website domain.
