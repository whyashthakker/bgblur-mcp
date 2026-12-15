---
name: blur-faces-in-media
description: Blur every face in an image or video using BGBlur. Use when the user wants to anonymize or redact faces in a photo or video for privacy.
---

Use this skill when the user asks to blur, hide, or anonymize faces in an image or video.

1. If the user message contains a public HTTPS image or video URL, use that exact URL as `media_url` and call the tool immediately. Do not ask them to upload the media again or ask what they want done when their requested operation is clear. Otherwise, pass an attached image/video as `media_file` when ChatGPT provides its contents. This remote plugin cannot read local filesystem paths.
2. Determine `media_type` ("image" or "video") from the file or user's description.
3. Call `blur_faces` with `media_url` (or `media_file`), `media_type`, and any requested `blur_strength` (0-1, default 0.8) or `pixelated` preference.
4. If the call returns a `job_id` instead of a finished output (async video jobs), tell the user and offer to check status with `get_job_status`.
5. Report the resulting output URL to the user.

Do not use this skill to blur a specific named individual's face while leaving others unblurred — `blur_faces` blurs all detected faces. If the user wants to target one described object instead of faces, use the blur-described-object skill.
