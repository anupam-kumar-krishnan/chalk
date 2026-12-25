# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web application.

Deployed on Vercel: https://chalk-mocha.vercel.app/

## Stack

Frontend: Next.js (App Router), React, TypeScript, Tailwind CSS.

Backend: Next.js Route Handlers.

Database: PostgreSQL (Neon).

Real-time collaboration: Liveblocks.

Authentication: Google OAuth and email/password authentication.

AI integration: Google Gemini API with Zod schema validation (in progress).

Deployment: Vercel.

## Users

Primary: Software engineers, developers, system designers, engineering students, and technical teams.

They design software systems, document architecture decisions, explain application workflows, and collaborate on technical documentation. Their information is often scattered across documents, whiteboards, diagramming tools, and communication platforms.

They want one workspace where they can write technical documentation, visualize architecture, and keep both artifacts connected.

They should be able to start with a template, create documentation, build diagrams, and invite collaborators without dealing with multiple disconnected tools.

## Product Purpose

Chalk is an engineering documentation workspace that brings technical documentation and architecture diagrams together.

Users can write documentation, create interactive architecture diagrams, generate diagrams from text using AI, and collaborate with other team members in real time.

Both artifacts are available in the same workspace, allowing users to read technical explanations alongside their visual representations.

Success: A developer can go from creating a workspace document to writing technical documentation and building its corresponding architecture diagram without switching between separate applications.

## Positioning

An engineering-focused documentation and diagramming workspace, rather than a generic document editor or standalone diagramming tool.

Chalk combines three core experiences:

1. **Documentation:** Write and organize technical documentation.
2. **Visualization:** Create interactive architecture diagrams using engineering-specific components.
3. **Collaboration:** Invite team members and edit shared documents in real time.

The workspace provides three viewing modes: Doc, Both (split view), and Diagram.

Users can start from pre-built engineering templates or create documents from scratch. Templates are read-only originals that users can duplicate with one click to create their own editable copies.

The product follows a freemium SaaS model, with free-tier document limits and a Pro upgrade workflow.

## Operating Context

Used in software engineering workflows, system design discussions, architecture planning, technical documentation, and team collaboration.

Users may work independently or with multiple collaborators editing the same document.

Typical workflows include:

- Documenting application architecture.
- Designing high-level system architecture (HLD).
- Mapping services, databases, queues, caches, and gateways.
- Creating authentication and user flows.
- Recording technical meeting notes and decisions.
- Explaining system components alongside architecture diagrams.
- Sharing documents with engineering teammates.

The interface uses a dark, developer-oriented visual design with an emphasis on readability, workspace efficiency, and minimal friction.

## Capabilities and Constraints

### Documentation Workspace

- Rich technical documentation editor.
- Three workspace modes: Doc, Both (split view), and Diagram.
- Documentation and diagrams available within the same document.
- Automatic saving of document changes.
- Reopening documents and continuing from their previously saved state.
- Dashboard for managing created documents.

### Interactive Diagram Editor

- 24+ engineering-specific diagram nodes.
- Components for services, databases, queues, caches, gateways, and other architectural elements.
- Custom node labels.
- Directional connectors, arrows, and lines.
- Shape creation, including circles, rectangles, and squares.
- Element selection, movement, and editing.
- Custom colors and visual styling.
- Diagram canvas with interactive editing controls.

### AI Integration

- Text-to-diagram generation using natural-language descriptions.
- Conversion of inline text chains into structured diagrams.
- Color-coded diagram generation.
- Google Gemini API integration with Zod schema validation (in progress).

### Templates

- System Design (HLD) template.
- User Flow template.
- Meeting Notes template.
- Read-only original templates.
- One-click template duplication to create editable documents.
- Templates available directly from the dashboard.

### Collaboration

- Real-time multi-user editing powered by Liveblocks.
- Email-based collaborator invitations.
- Automated invitation email notifications.
- Single-use invitation links.
- Invitation links expire after one hour.
- Direct workspace access through invitation links.

### Authentication and Security

- Email/password signup and login.
- Google OAuth authentication.
- Forgot-password workflow with email notifications.
- Single-use password reset tokens.
- Multi-device session invalidation.
- Invitation token expiration and single-use enforcement.

### Dashboard and Document Management

- Centralized All Files dashboard.
- Document search.
- Document sorting.
- Recently edited timestamps.
- Document renaming.
- Document deletion.
- File usage indicator.
- Free-tier document quota enforcement.
- Pro subscription upgrade flow.

### Freemium SaaS Workflow

- Free plan with a limit of three documents.
- Usage tracking against the free-tier quota.
- Upgrade prompts when the free limit is reached.
- Pro subscription upgrade workflow.

Actual payment processing and subscription lifecycle management are not yet implemented.

## Brand Commitments

- Name: Chalk.
- Category: Engineering Documentation & Diagramming SaaS.
- Core promise: Technical documentation and architecture diagrams in one collaborative workspace.
- Visual identity: Dark interface, clean typography, developer-focused UI, and minimal visual clutter.
- Product direction: Focus on engineering documentation, architecture visualization, and collaboration rather than becoming a generic productivity platform.

## Evidence on Hand

- Live deployed application: https://chalk-mocha.vercel.app/
- Working authentication with Google OAuth and email/password.
- Email-based password recovery and collaborator invitations.
- Single-use invitation links with one-hour expiration.
- Real-time collaboration using Liveblocks.
- Interactive documentation and diagram workspace.
- Three workspace modes: Doc, Both, and Diagram.
- 24+ engineering diagram nodes.
- Dashboard with templates, document search, sorting, and file management.
- Free-tier quota enforcement with three-document limit.
- AI text-to-diagram integration in progress.

No verified user counts, customer testimonials, revenue figures, or production-scale performance benchmarks are available. Do not invent any.

## Product Principles

1. **Documentation and visualization belong together:** Technical explanations and architecture diagrams should complement each other.
2. **Reduce the blank-page problem:** Provide useful engineering templates that users can duplicate and customize.
3. **Make collaboration seamless:** Multiple engineers should be able to work within the same document without unnecessary friction.
4. **Preserve user work:** Autosave and document restoration should make losing work difficult.
5. **Engineering-first experience:** Prioritize features that solve real software documentation and architecture problems.
6. **AI should be useful:** Generated diagrams should be structured, understandable, editable, and relevant to engineering workflows.
7. **Simplicity over feature overload:** Keep the workspace focused, intuitive, and efficient.
8. **Security by design:** Authentication, invitations, sessions, and document access should be handled securely.
9. **Freemium without friction:** Let users experience the product before asking them to upgrade.
10. **Polish every interaction:** Loading states, errors, saving indicators, transitions, and feedback should make the application feel reliable and predictable.
