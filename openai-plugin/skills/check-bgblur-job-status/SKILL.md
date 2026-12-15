---
name: check-bgblur-job-status
description: Check the status of an asynchronous BGBlur job and the account's remaining BGBlur credits. Use when the user asks about job progress, results, or credit balance.
---

Use this skill when the user asks whether a BGBlur job has finished, wants its result, or asks about remaining credits/usage.

1. If the user provides a `job_id` (returned earlier by an async tool like `blur_video_background`), call `get_job_status` with it and report the status and, if complete, the output URL.
2. If the user asks about credits or usage, call `check_credits` and report the balance.
3. If the user asks for both, call both tools and summarize together.

Never guess or fabricate a job's status or a credit balance — always call the tool first.
