## TrackFlow Bug Report

Project: `Fix-the-Broken-Form-TrackFlow`

Local app tested at: `http://127.0.0.1:5173`

Live URL: `https://fix-the-broken-form-trackflow.vercel.app`

### Bug 1: Empty submission succeeds

Observed behavior:
Submitting the form with every field blank still shows a success banner and creates a filed bug entry.

Root cause:
`validate()` in `src/App.jsx` always returns `true`, and `handleSubmit()` calls it without using the result to stop submission.

### Bug 2: Double submission is allowed

Observed behavior:
Double-clicking `Submit Bug Report` creates duplicate bug entries in the session list, and the button stays clickable during the async request.

Root cause:
`loading` state exists but `setLoading(true)` is never called before `await submitBugReport(form)`, `setLoading(false)` is never restored in `finally`, and the submit button is never disabled from JSX.

### Bug 3: Form is not cleared after success

Observed behavior:
After a successful submit, all previously entered values remain in the form inputs.

Root cause:
The success path updates `successId` and `submitted`, but never resets `form` back to its empty state.

### Bug 4: Server-side errors disappear silently

Observed behavior:
Submitting a title containing `login` produces no visible error even though the mock API rejects the request.

Root cause:
The `catch` block swallows the rejected API payload and never routes `err.field` errors into `errors` or general failures into `serverError`.

### Bug 5: No field-level validation messages are shown

Observed behavior:
Leaving only the title blank shows no message next to the title field, and the user gets no guidance on what must be fixed.

Root cause:
`errors` state is declared but never populated by validation, never cleared during correction, and none of the form fields render `errors.<field>` in JSX.

### Bug 6: Invalid step counts are accepted

Observed behavior:
Entering `-5` in `No. of Steps` still submits successfully.

Root cause:
`validate()` has no rule for `stepsCount`, so empty, zero, and negative values are never rejected before submission.
