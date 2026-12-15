# MCP tool annotation notes for OpenAI review

These justifications explain the annotations exposed by the remote MCP server.
Paste them into the matching tool review fields if the submission form asks.

## Read-only tools

Tools: `check_credits`, `list_features`, `get_job_status`

- `readOnlyHint: true`: Each tool retrieves credit balance, BGBlur's own feature catalog, or the status/result for a job. None starts or changes a job.
- `destructiveHint: false`: These calls do not modify media, account state, or job state.
- `openWorldHint: false`: Calls are limited to the authenticated BGBlur account or BGBlur's own bounded feature catalog; they do not search arbitrary public entities.

## Media processing tools

Tools: `blur_background`, `remove_background`, `blur_faces`,
`blur_license_plates`, `blur_video_background`, `blur_anything`

- `readOnlyHint: false`: Each call uploads/uses media, starts processing, and creates a new output or asynchronous job.
- `destructiveHint: true`: Processing consumes BGBlur account credits, which cannot be restored by undoing the generated output. The original source media is not overwritten. Users should authorize a processing request before the tool runs.
- `openWorldHint: true`: The tools can fetch media from user-supplied public URLs outside the connected BGBlur account.

The remote HTTP server does not expose the local-only `upload_image` or
`upload_video` tools.
