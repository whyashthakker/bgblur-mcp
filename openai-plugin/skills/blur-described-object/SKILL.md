---
name: blur-described-object
description: Blur any object described in a text prompt (e.g. "the red car", "all phone screens") anywhere it appears in an image or video using BGBlur.
---

Use this skill when the user wants to blur something they describe in words, rather than faces or license plates specifically.

1. Identify the media: use a public HTTPS URL, or pass an attached image/video as `media_file` when ChatGPT provides its contents to the tool. This remote plugin cannot read local filesystem paths.
2. Determine `media_type` ("image" or "video") and write a short natural-language `prompt` describing the object to blur.
3. Call `blur_anything` with `media_url` (or `media_file`), `media_type`, `prompt`, and any requested `blur_strength`, `pixelated`, or `pixelation_strength`.
4. Report the resulting output URL to the user.

This skill must never be used to target a person's face or identity (e.g. "blur John's face", "blur the person on the left") — refuse and suggest the blur-faces-in-media skill instead, since `blur_anything` rejects identity-targeted prompts by design.
