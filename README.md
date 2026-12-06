# NoteHub

NoteHub is a responsive personal notes workspace built with React and Vite. It uses Supabase Authentication and a Supabase Postgres database to provide private, cloud-saved notes with rich text editing.

## Features

- Email/password authentication and sign-out
- Create, edit, delete, search, and pin notes
- Create, rename, delete, and organize notes in personal folders
- Pinned and all-notes dashboard filters
- Rich text editing with TipTap
- Keyboard shortcuts:
  - `Cmd/Ctrl+B` for bold
  - `Cmd/Ctrl+I` for italic
  - `Cmd/Ctrl+S` to save
- Word and character counts
- Saving, unsaved-change, loading, empty, and error states
- Responsive desktop, tablet, and mobile layouts

## Technology stack

- React 19
- Vite
- React Router DOM
- TipTap / ProseMirror
- Supabase Auth and Postgres
- Lucide React
- Sonner
- CSS

## Architecture and data flow

- `src/App.jsx` manages authentication state, dashboard state, note filters, search, editor state, and sign-out.
- `src/pages/Auth.jsx` provides login and registration through Supabase Auth.
- `src/components/RichTextEditor.jsx` maintains the TipTap editor and persists editor HTML to React state through `onChange`.
- `src/services/notesService.js` is the data-access layer for notes:
  - queries include the authenticated `user_id`
  - inserts set `user_id` from `supabase.auth.getUser()`
  - updates and deletes restrict both `id` and `user_id`
- Supabase RLS is the final authorization boundary for all note operations.

The dashboard loads notes after authentication, combines search text with the active All/Pinned filter, and updates the local note list optimistically or after successful database operations.

## Supabase database schema

Create a `notes` table in Supabase with the following fields:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, recommended default `gen_random_uuid()` |
| `user_id` | `uuid` | References `auth.users(id)` |
| `title` | `text` | Note title |
| `content` | `text` | TipTap HTML |
| `category` | `text` | Personal, Work, Study, or Ideas |
| `color` | `text` | Defaults to `default` |
| `folder_id` | `uuid` | Nullable; references `folders(id)` with `ON DELETE SET NULL` |
| `is_pinned` | `boolean` | Defaults to `false` |
| `created_at` | `timestamptz` | Defaults to `now()` |
| `updated_at` | `timestamptz` | Defaults to `now()` |

Enable RLS on `notes`. Add policies that authorize the authenticated user only for their own rows:

- **SELECT:** `auth.uid() = user_id`
- **INSERT:** `auth.uid() = user_id`
- **UPDATE:** `auth.uid() = user_id`
- **DELETE:** `auth.uid() = user_id`

Keep RLS enabled and avoid broad `public` policies. The application explicitly includes `user_id` filters, while RLS provides protection against direct or unintended cross-user access.

The folder migration creates this separate table:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, defaults to `gen_random_uuid()` |
| `user_id` | `uuid` | References `auth.users(id)` |
| `name` | `text` | Required, unique per user |
| `created_at` | `timestamptz` | Defaults to `now()` |

The additive migration is in [`supabase/migrations/20261206191300_add_note_folders.sql`](./supabase/migrations/20261206191300_add_note_folders.sql). It enables owner-only folder RLS, adds the nullable `notes.folder_id` foreign key with `ON DELETE SET NULL`, and validates that a folder belongs to the note owner. Apply it in the Supabase SQL Editor before using folder navigation; it is not applied by the app.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root.

3. Add these environment variable names:

   ```text
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

   Use Supabase project values from the project's API settings. Do not commit `.env.local` or actual credentials.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL shown by Vite.

## Available scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Screenshots

Screenshots are not included yet.

- `docs/screenshots/dashboard.png` - Dashboard and note cards
- `docs/screenshots/editor.png` - Rich text editor modal
- `docs/screenshots/mobile.png` - Mobile dashboard layout
