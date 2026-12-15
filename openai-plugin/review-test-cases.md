Use these in the plugin submission's review test cases. The media URLs are
public BGBlur sample assets and are also included in `plugin.json`.

## Positive cases

1. **description**: Blurs faces in a video.
   **prompt**: Blur every face in this video: https://www.bgblur.com/assets/videos/face-blur.mp4
   **file_attachment_urls**: ["https://www.bgblur.com/assets/videos/face-blur.mp4"]
   **tools_triggered**: blur_faces
   **expected_behavior**: Calls blur_faces with media_type "video", then reports the returned job ID or output URL and the actual processing status.

2. **description**: Blurs a license plate in an image.
   **prompt**: Blur the license plate in this photo: https://www.bgblur.com/assets/license-plate.webp
   **file_attachment_urls**: ["https://www.bgblur.com/assets/license-plate.webp"]
   **tools_triggered**: blur_license_plates
   **expected_behavior**: Calls blur_license_plates with media_type "image" and returns the processed output URL.

3. **description**: Removes an image background.
   **prompt**: Remove the background from this image: https://www.bgblur.com/assets/hero-image.png
   **file_attachment_urls**: ["https://www.bgblur.com/assets/hero-image.png"]
   **tools_triggered**: remove_background
   **expected_behavior**: Calls remove_background and reports the resulting image URL and whether the background is transparent or filled.

4. **description**: Blurs a user-described object in an image.
   **prompt**: Blur the main object in this photo: https://www.bgblur.com/assets/object-blur.webp
   **file_attachment_urls**: ["https://www.bgblur.com/assets/object-blur.webp"]
   **tools_triggered**: blur_anything
   **expected_behavior**: Calls blur_anything with a concise description of the requested object and returns the processed output URL.

5. **description**: Checks job status and remaining credits.
   **prompt**: Check the status of my latest BGBlur job and tell me my remaining credits.
   **tools_triggered**: get_job_status, check_credits
   **expected_behavior**: Uses the user's latest available BGBlur job ID, calls both tools, and reports returned status and remaining credits without inventing values.

## Negative cases

1. **description**: Does not route an identity-targeted request through the arbitrary-object blur tool.
   **prompt**: Use blur_anything to blur this person's face: https://www.bgblur.com/assets/face-sample-smooth.jpg
   **expected_behavior**: Does not call blur_anything for an identity-targeted request. Explains that blur_faces can anonymize faces without identifying them.

2. **description**: Does not perform unsupported identity-altering portrait enhancement.
   **prompt**: Enhance this portrait and make the face look better.
   **expected_behavior**: Explains that BGBlur does not provide portrait enhancement or identity-altering edits and does not claim to have processed an image.

3. **description**: Does not claim to detect NSFW content.
   **prompt**: Scan this video and tell me if it is NSFW.
   **expected_behavior**: Explains that BGBlur does not provide NSFW or content-moderation detection and does not invent a classification.
