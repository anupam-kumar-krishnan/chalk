# _Chalk_

<img width="1600" height="826" alt="image" src="https://github.com/user-attachments/assets/6e3d65c6-17b4-4887-a8fc-dc3931655793" />

Chalk is an engineering **documentation** workspace that brings **technical docs** and **architecture diagrams** together. Write documentation, visualize systems, and generate diagrams from text, all in one place.

**Live demo:** [chalk-mocha.vercel.app](https://chalk-mocha.vercel.app)

## _Features_

- **Unified Docs & Diagrams:** Write documentation beside an interactive canvas, and switch between Doc, Both and Diagram views.
- **Real-time Collaboration:** Edit docs and diagrams together, with live mouse cursors and text carets showing each person's name.
- **AI Text-to-Diagram:** Turn a plain-English prompt into a diagram. Without an AI key, chains such as `Client -> API -> Database` still work.
- **Interactive Diagram Canvas:** Draw with shapes, arrows, freehand, text and 24 engineering icons, with custom labels, colours and links.
- **Engineering Templates:** Start from System Design, User Flow or Meeting Notes.
- **Invitations:** Invite editors by email with a direct link to the file.
- **File Dashboard:** Search, sort, rename and delete your files.
- **Auth & Session Security:** Google and email/password sign-in, with password reset that signs out other sessions.
- **Free Tier:** Up to 3 files per user. Pro payments are coming soon.

## _Tech Stack_

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Redux Toolkit, Tiptap, Motion
- **Real-time:** Liveblocks and Yjs
- **Backend & Database:** Next.js Route Handlers, PostgreSQL (Neon)
- **AI:** Anthropic Claude API
- **Auth:** Better Auth with Google OAuth and email/password
- **Email:** Nodemailer with Gmail
- **Deployment:** Vercel

## _How Real-time Editing Works_

Each file has its own Liveblocks room, and only its owner and invited editors can join. Text, title and diagram changes are shared through a Yjs document and autosaved to PostgreSQL.

## _Getting Started_

You need Node.js 20 or later and a PostgreSQL database with the Better Auth tables and Chalk's `files` and `file_editors` tables.

```bash
git clone https://github.com/anupam-kumar-krishnan/chalk.git
cd chalk
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable                                   | Used for                                   |
| ------------------------------------------ | ------------------------------------------ |
| `DATABASE_URL`                             | PostgreSQL connection                      |
| `BETTER_AUTH_URL`                          | App address, used in auth and invite links |
| `BETTER_AUTH_SECRET`                       | Signing sessions                           |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in                             |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`         | Invite and password reset emails           |
| `LIVEBLOCKS_SECRET_KEY`                    | Real-time collaboration                    |
| `GEMINI_API_KEY`                           | AI diagrams                                |

### Tests

```bash
npm test
```

## _Documentation_

- [Product overview](./PRODUCT.md)
- [Design guide](./DESIGN.md)

## _Screenshots_

### _Sign In_

![Sign In](./Readme%20Assets/Sign-in.png)

### _Dashboard_

![Dashboard](./Readme%20Assets/Dashboard.jpeg)

### _Template (Read Only)_

![Template](./Readme%20Assets/Template.jpeg)

### _Workspace_

![Workspace](./Readme%20Assets/Workspace.jpeg)

### _Profile_

![Profile](./Readme%20Assets/Profile.png)

### _Forgot Password_

![Forgot Password](./Readme%20Assets/Forget-password.png)
