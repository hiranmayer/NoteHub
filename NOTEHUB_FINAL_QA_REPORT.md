# NoteHub Final QA Report

## 1. Project overview and testing environment

NoteHub is a React/Vite application using Supabase Authentication and Postgres for private notes and folders. QA was performed against the existing local Vite application and the configured Supabase project using the public client configuration and authenticated sessions created for this test.

- Workspace: `/Users/hiranmayee/notesphere`
- Environment file: `.env.local` was present. Values were not printed or included in this report.
- Browser checks: integrated browser at `http://localhost:5173`
- Cloud checks: Supabase JS client using the project's publishable key and per-account authenticated sessions
- No application source or database migration files were changed during QA.
- A second Vite process was not started because a Vite process already held the project lock. The existing app responded successfully in the browser.

## 2. Test account status

| Account | Status | Password |
| --- | --- | --- |
| User A (`notehub.demo.a@gmail.com`) | Created and authenticated; signup returned an active session without requiring email confirmation | Generated temporarily in process; not retained or disclosed |
| User B (`notehub.demo.b@gmail.com`) | Created and authenticated; signup returned an active session without requiring email confirmation | Generated temporarily in process; not retained or disclosed |

These were newly created accounts; signup responses indicated they were not existing accounts. The Auth accounts were retained. The test process sent requests to remove the test notes and remaining test folders, but did not inspect the returned delete errors or verify cleanup with a final read. Cleanup is therefore **unverified**. The temporary passwords were deliberately not saved; use the Supabase password recovery flow (requires access to each mailbox) to set usable passwords for later access.

## 3. Test-case table

`PASS` means the operation was actually executed and its result was checked. Tests limited to code inspection or not run are identified separately.

| Test ID | Test description | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| AUTH-A | Create User A demo account | New account authenticates without using an existing account | New account created; Supabase returned an authenticated session | PASS |
| AUTH-B | Create User B demo account | New account authenticates without using an existing account | New account created; Supabase returned an authenticated session | PASS |
| A-NOTES | Create two User A notes | Both notes are stored as distinct records | Two distinct notes created through Supabase | PASS |
| B-NOTES | Create two User B notes | Both notes are stored as distinct records | Two distinct notes created through Supabase | PASS |
| A-FOLDERS | Create two User A folders | Both folders are stored as distinct records | Two distinct folders created through Supabase | PASS |
| B-FOLDER | Create a User B folder | Folder is stored for User B | Folder created through Supabase | PASS |
| A-ASSIGN | Assign User A notes to their folders | Both assignments persist | Both assignments succeeded | PASS |
| B-ASSIGN | Assign a User B note to their folder | Assignment persists | Assignment succeeded | PASS |
| A-PIN-COLOUR | Pin a User A note and set lavender | Pin and colour persist on reread | Both values were read back correctly | PASS |
| B-PIN-COLOUR | Pin a User B note and set mint | Pin and colour persist on reread | Both values were read back correctly | PASS |
| A-EDIT | Edit a coloured User A note | Edited content persists without resetting colour | Title/content update succeeded; lavender remained on reread | PASS |
| CROSS-FOLDER | Assign User A's note to User B's folder | Database rejects cross-owner assignment | Supabase rejected the update | PASS |
| FOLDER-DELETE | Delete a User A folder containing a note | Folder is deleted; note remains with `folder_id = NULL` | Note remained and its folder reference was null | PASS |
| ISOLATION-READ | Query notes and folders without client-side owner filters as each user | Each authenticated user sees only their own rows | Both unfiltered authenticated queries contained only that user's records | PASS |
| USER-SWITCH | Sign out as User A, sign in as User B, then read notes | User B sees only User B records | User B session returned only User B records | PASS |
| APP-LANDING | Load the landing page | NoteHub page renders with the correct title | Page rendered; title was `NoteHub` | PASS |
| APP-LOGIN | Load login route | Login form is available | Login heading and email field rendered | PASS |
| APP-REGISTER | Load registration route | Registration form is available | Registration heading, email and password fields rendered | PASS |
| APP-PROTECTION | Open `/dashboard` without an app session | Route redirects to login | Browser redirected to `/login` | PASS |
| APP-RESPONSIVE | Check landing, login and register at widths 1440, 768 and 390 px | No horizontal overflow | No horizontal overflow observed on these routes at those widths | PASS |
| QUALITY-LINT | Run `npm run lint` | Lint completes successfully | Exit code 0; no lint diagnostics | PASS |
| QUALITY-BUILD | Run `npm run build` | Production build completes | Build succeeded; one non-blocking chunk-size warning | PASS |
| APP-START | Verify the app is available | App serves and renders | Existing Vite server responded and rendered browser routes. A duplicate dev process was blocked by the existing Vite lock. | PASS |
| CLEANUP | Verify removal of test note/folder rows | Only created test rows are removed | Delete requests were sent for generated test IDs, but returned errors and final state were not checked | BLOCKED |
| UI-FLOW | Perform all note/folder/pin/colour operations through the authenticated browser UI | UI flows complete and reflect cloud state | Not executed; cloud operations used authenticated Supabase SDK calls | NOT RUN |
| UI-REFRESH | Reload/reopen the authenticated app and verify notes after logout/login | Saved UI state remains available | Database rereads verified persistence, but an authenticated browser reload/reopen was not performed | NOT RUN |
| DASHBOARD-RESPONSIVE | Check the authenticated dashboard/sidebar/editor at desktop, tablet and mobile widths | No overflow, clipping or overlap | Authenticated dashboard was not loaded in the browser | NOT RUN |
| EDITOR-UI | Exercise TipTap formatting, counts, shortcuts and save through the UI | Formatting and editor behavior work interactively | Not manually exercised in this QA run | NOT RUN |
| SQL-METADATA | Inspect Postgres catalog for RLS enablement and exact policy definitions | Catalog confirms expected RLS configuration | No direct SQL catalog/dashboard access was used; runtime isolation behavior was tested instead | NOT RUN |
| NOTE-DELETE-UI | Delete an individual note through the application UI | Note is deleted and dashboard refreshes | Not performed as a functional UI test; cleanup requests are not a substitute for this test | NOT RUN |
| TEST-SUITE | Run automated test suite | Existing tests pass | `package.json` has no test script; no test suite was available to run | NOT RUN |

**Totals:** 23 PASS, 0 FAIL, 1 BLOCKED, 7 NOT RUN (31 cases).

## 4. User A test results

- Created two distinct notes and two folders using the authenticated User A session.
- Assigned each note to a User A folder.
- Pinned one note and persisted its lavender colour; rereading the row returned both values.
- Edited that note and reread it; the edited title remained and the lavender colour was preserved.
- Deleted the other User A folder; its note remained and had a null folder reference.
- A cross-user folder assignment was rejected by the database.

These were direct authenticated Supabase operations, not clicks through the NoteHub dashboard.

## 5. User B test results

- Created two distinct notes and one folder using the authenticated User B session.
- Assigned a note to the User B folder.
- Pinned one note and persisted its mint colour; rereading the row returned both values.

These were direct authenticated Supabase operations, not clicks through the NoteHub dashboard.

## 6. User isolation and RLS results

- Authenticated, unfiltered reads of `notes` and `folders` returned only the current user's records for each test account.
- After signing out of User A and signing in as User B, the same client read only User B's note rows.
- Assigning a User A note to a User B folder was rejected.
- `notesService.js` also scopes note operations by the authenticated user's `user_id`; folder operations similarly scope by owner.
- The folder migration defines owner-only folder RLS policies and a trigger that enforces note/folder ownership. Runtime checks exercised the deployed behavior. Direct inspection of the remote RLS catalog and policy definitions was not performed.

## 7. Supabase cloud persistence results

- Notes and folders were created in the configured Supabase project using authenticated sessions.
- Folder assignment, pinning, colour updates, and note edits were read back from Supabase successfully.
- The remote schema accepted `color` updates, `folder_id` assignments, and folder CRUD, demonstrating those fields/tables were available to these requests.
- The folder deletion behavior preserved the note and cleared its folder reference.
- These checks establish database persistence through fresh reads, but do not establish browser reload behavior in the authenticated application.
- Test-record cleanup was attempted but could not be confirmed; see the blocked cleanup case above.

## 8. Lint results

`npm run lint` passed with exit code 0 and no lint diagnostics.

## 9. Production build results

`npm run build` passed. Vite emitted a non-blocking warning that the minified JavaScript chunk is larger than 500 kB. No build errors occurred.

## 10. Security and configuration review

- The frontend Supabase client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Both expected public configuration variable names were present in `.env.local`; their values were not printed or included in this report.
- No service-role key variable names were present in `.env.local`; no service-role references were found in the inspected frontend source.
- `.gitignore` contains `*.local`, which matches `.env.local`. The workspace has no Git repository metadata, so tracked status and commit history could not be verified.
- The dashboard route redirects unauthenticated browser visits to `/login`.
- Runtime authenticated queries demonstrated row isolation for the two newly created users. Direct SQL catalog inspection was not performed.
- No credentials, passwords, or service-role key values are included in this report.

## 11. Bugs discovered and fixes applied

No application code changes were made during this QA pass, and no code bug requiring a fix was confirmed by the executed tests. The build-size warning is non-blocking and was not changed.

## 12. Screenshots or evidence available

No screenshot files were saved. Browser page snapshots and command/cloud-test results were available during the QA session; the test table records the executed outcomes.

## 13. Remaining issues and limitations

1. Verify cleanup of the newly created test note and folder rows. The cleanup requests were issued, but their returned error fields and final database state were not checked.
2. The temporary account passwords were not retained. Use Supabase password recovery for each account if future sign-in is needed, with access to the corresponding inbox.
3. Perform the authenticated browser workflow for dashboard CRUD, folders, pinning, colours, editor formatting, save shortcuts, browser refresh, and mobile/tablet dashboard layout.
4. Direct SQL catalog inspection of RLS enablement and exact policy definitions remains outstanding.
5. There is no `npm test` script or existing test suite in `package.json`.
6. The production bundle has a non-blocking chunk-size warning.

## 14. Final readiness assessment

The production build and lint checks pass. The local public/auth routes rendered at the checked viewport sizes, and the two newly created accounts passed the executed Supabase persistence and isolation checks, including folder ownership validation. This is **not a complete end-to-end UI sign-off**: authenticated dashboard/editor browser tests and cleanup verification remain outstanding. For college submission, complete those manual checks and confirm the test rows are removed before treating the QA process as fully complete.
