---
name: remove-image-background
description: Remove or replace the background of an image using BGBlur. Use when the user wants a cutout, transparent background, or a flat color background behind the subject.
---

Use this skill when the user asks to remove, cut out, or replace the background of an image.

1. Identify the image: use a public HTTPS URL, or pass an attached image as `media_file` when ChatGPT provides its contents to the tool. This remote plugin cannot read local filesystem paths.
2. Ask or infer whether the user wants a transparent background (`output_transparent: true`, default) or a solid color fill (`output_transparent: false` with a `background_color` hex value).
3. Call `remove_background` with `image_url` (or `media_file`), `output_transparent`, `background_color` if applicable, and `output_format` ("png" for transparency, "jpg"/"webp" otherwise).
4. Report the resulting output image URL to the user.

If the user instead wants the background kept but blurred (not removed), use the blur-background behavior of this plugin's `blur_background` tool, not this skill.
