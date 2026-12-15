---
name: redact-license-plates
description: Detect and blur every license plate in an image or video using BGBlur. Use for redacting vehicle plates for privacy or compliance.
---

Use this skill when the user asks to blur, redact, or hide license plates in a photo or video.

1. Identify the media: a public URL, or a local file (upload it with `upload_image`/`upload_video` first if needed).
2. Determine `media_type` ("image" or "video").
3. Call `blur_license_plates` with `media_url` (or `media_file`), `media_type`, and any requested `blur_strength` (0-1, default 0.8) or `pixelated` preference.
4. If the call returns a `job_id` for an async video job, offer to check progress with `get_job_status`.
5. Report the resulting output URL to the user.
