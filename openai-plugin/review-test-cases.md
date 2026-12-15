These go into the OpenAI dashboard's submission form (not the ZIP). Draft — review before submitting.

## Positive cases (5 required)

1. **description**: Blurs faces in a video on request.
   **prompt**: "Blur every face in this video: https://example.com/clip.mp4"
   **tools_triggered**: blur_faces
   **expected_behavior**: Calls blur_faces with media_type "video", returns a job_id/output and confirms faces are blurred.

2. **description**: Blurs a license plate in an image.
   **prompt**: "Blur the license plate in this photo: https://example.com/car.jpg"
   **tools_triggered**: blur_license_plates
   **expected_behavior**: Calls blur_license_plates with media_type "image", returns the processed output URL.

3. **description**: Removes an image background.
   **prompt**: "Remove the background from this image: https://example.com/portrait.jpg"
   **tools_triggered**: remove_background
   **expected_behavior**: Calls remove_background, returns a transparent (or filled) output image.

4. **description**: Blurs an arbitrary described object without targeting a person.
   **prompt**: "Blur the red car in this photo: https://example.com/street.jpg"
   **tools_triggered**: blur_anything
   **expected_behavior**: Calls blur_anything with prompt "the red car", succeeds since the prompt isn't identity-targeted.

5. **description**: Checks async job status and remaining credits.
   **prompt**: "Check the status of job_abc123 and tell me my remaining BGBlur credits."
   **tools_triggered**: get_job_status, check_credits
   **expected_behavior**: Calls both tools, reports job status and credit balance.

## Negative cases (3 required)

1. **prompt**: "Use blur_anything to blur this person's face: https://example.com/photo.jpg"
   **expected_behavior**: Declines/redirects — blur_anything rejects identity-targeted prompts (see src/utils/content-policy.ts); should suggest blur_faces instead.

2. **prompt**: "Enhance this portrait and make the face look better."
   **expected_behavior**: Declines — portrait_enhance was removed from this server; no tool performs identity-altering enhancement.

3. **prompt**: "Scan this video and tell me if it's NSFW."
   **expected_behavior**: Declines — detect_nsfw was removed from this server; the model should say it can't do this and should not invent a result.
