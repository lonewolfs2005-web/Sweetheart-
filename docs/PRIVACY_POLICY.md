# Privacy Policy

The user-facing privacy policy is served by the app at **`/privacy.html`** (source: `public/privacy.html`). It is linked from Settings and is the URL to give to the Play Store.

Engineering summary of the data flows the policy promises (keep the two in sync):

| Data | Where | When it leaves the device | Retention |
|---|---|---|---|
| Profile, progress, responses | Device localStorage | Only with cloud backup | Until the user deletes it |
| Cloud backup blob | Server `DATA_DIR` | User-initiated | Deleted on request; purged after 365 days of inactivity (`RETENTION_DAYS`) |
| AI coach text | Server (in memory only) → Anthropic API | User presses "Get feedback" | Not stored or logged by us |
| Microphone audio (speak-aloud) | Phone's speech-recognition service | Only while the user is recording; the app stores the text transcript, never audio | Transcript on device only |
| Location (GPS run) | Device (a foreground service keeps tracking while the screen is off; a notification shows while it runs) | Never: the route is used to compute distance and is not saved | Only distance and time are saved |
| Backup file | A place the user picks in the Android share sheet | Only where the user sends it | Under the user's control |
| Reminders | Device notification scheduler | Never | Until turned off |
| Crash reports | Server logs | On a client error | Log retention (≤ 30 days recommended) |
| IP address | Server request logs | Every request | ≤ 30 days |

Change process: any new data flow requires updating `public/privacy.html` (and its effective date), this table, `SECURITY_AUDIT.md`, and the Play Store data safety form.
