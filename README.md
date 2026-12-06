# NoteHub

**NoteHub** is a cloud-based personal notes workspace built with React and Vite. It uses Supabase Authentication and Supabase Postgres to keep each user's notes private and synchronized across sessions.

## Live application

<https://note-hub-coral-delta.vercel.app>

**[Open NoteHub — Live Demo](https://note-hub-coral-delta.vercel.app)**  
**Source code:** [GitHub Repository](https://github.com/hiranmayer/NoteHub)

NoteHub is deployed on Vercel and served from the production deployment. New commits pushed to the `main` branch trigger production deployments.

## Features

- Email/password registration, login, and sign-out
- Create, edit, delete, search, and pin notes
- Create, rename, delete, and organize notes in personal folders
- Expandable folders in the sidebar
- Move notes between folders using sidebar drag-and-drop
- Remove a note from a folder or permanently delete it with a confirmation step
- Pinned and all-notes dashboard filters
- Rich text editing with TipTap
- Note color options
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
- Vercel (deployment)

## Architecture and data flow

- `src/App.jsx` manages authentication state, dashboard state, note filters, search, editor state, and sign-out.
- `src/pages/Auth.jsx` provides login and registration through Supabase Auth.
- `src/components/RichTextEditor.jsx` maintains the TipTap editor and persists editor HTML to React state through `onChange`.
- `src/components/Sidebar.jsx` provides navigation, folder expansion, and sidebar note interactions.
- `src/services/notesService.js` is the data-access layer for notes:
  - queries include the authenticated `user_id`
  - inserts set `user_id` from the authenticated Supabase user
  - updates and deletes restrict both `id` and `user_id`
- Supabase Row Level Security (RLS) is the final authorization boundary for database operations.

The dashboard loads notes after authentication, combines search text with the active All/Pinned filter, and updates the local note list as database operations complete.

## Supabase database schema

The application uses a `notes` table with these fields:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, recommended default `gen_random_uuid()` |
| `user_id` | `uuid` | References `auth.users(id)` |
| `title` | `text` | Note title |
| `content` | `text` | TipTap HTML |
| `category` | `text` | Note category |
| `color` | `text` | Note color; defaults to `default` |
| `folder_id` | `uuid` | Nullable; references `folders(id)` with `ON DELETE SET NULL` |
| `is_pinned` | `boolean` | Defaults to `false` |
| `created_at` | `timestamptz` | Defaults to `now()` |
| `updated_at` | `timestamptz` | Defaults to `now()` |

Enable RLS on `notes` and use owner-scoped policies for SELECT, INSERT, UPDATE, and DELETE based on `auth.uid() = user_id`. Keep RLS enabled and avoid broad public policies.

The `folders` table stores each user's folders:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, defaults to `gen_random_uuid()` |
| `user_id` | `uuid` | References `auth.users(id)` |
| `name` | `text` | Folder name, unique per user |
| `created_at` | `timestamptz` | Defaults to `now()` |

The additive migration is in [`supabase/migrations/20261206191300_add_note_folders.sql`](./supabase/migrations/20261206191300_add_note_folders.sql). It enables owner-only folder RLS, adds the nullable `notes.folder_id` foreign key with `ON DELETE SET NULL`, and validates that a folder belongs to the note owner. Apply the migration in the Supabase SQL Editor before using folder navigation; it is not applied automatically by the app.

## Local setup

1. Clone the repository:

   ```bash
   git clone https://github.com/hiranmayer/NoteHub.git
   cd NoteHub
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root with your Supabase project credentials:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   Get these values from your Supabase project's API settings. Use the publishable/anon key intended for client-side applications. **Never use or expose the Supabase `service_role` key in frontend code.** Do not commit `.env.local` or actual credentials.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL shown by Vite.

## Deployment

The production application is hosted on Vercel and connected to this GitHub repository.

- Repository: `hiranmayer/NoteHub`
- Production branch: `main`
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Configure the following environment variables in the Vercel project settings for the required deployment environments:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

After pushing a commit to `main`, Vercel can automatically create a new production deployment. Configure the production domain in Supabase Authentication's URL settings and add the deployed domain to the allowed redirect URLs as required by the authentication flow.

## Available scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## QA and testing

The repository includes [`NOTEHUB_FINAL_QA_REPORT.md`](./NOTEHUB_FINAL_QA_REPORT.md), which documents the recorded QA results and the scope and limitations of those tests. The report records 23 passing checks, 0 failing checks, 1 blocked check, and 7 checks not run. Some checks were performed through the Supabase SDK rather than a fully authenticated browser session; consult the report for details.

## Screenshots

Add application screenshots in `docs/screenshots/` and link them here when available.
