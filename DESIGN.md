# Chalk design guide

## 1. Product

Chalk is a docs and diagramming workspace. You describe a system in words, AI drafts the diagram, and you edit it together with others.

> Explain it in words. Draw it in seconds.

## 2. Principles

- **Words and diagram sit side by side.** The workspace offers Doc, Both and Diagram views.
- **Dark and quiet.** Flat surfaces and thin borders let the content stand out.
- **One accent.** Pink marks the main action, progress, selection and focus.
- **AI drafts, people decide.** Everything generated can be moved, edited and undone.

## 3. Colour

### App tokens (`src/app/globals.css`)

| Token   | Hex       | Use                              |
| ------- | --------- | -------------------------------- |
| `ink`   | `#14161A` | Page background, text on pink    |
| `panel` | `#1C1F25` | Toolbars, menus, inputs, dialogs |
| `line`  | `#2C3038` | Borders, dividers, hover fill    |
| `paper` | `#ECEAE4` | Primary text                     |
| `mute`  | `#8B909A` | Secondary text, idle icons       |
| `pop`   | `#FF4D6D` | Accent                           |

In app screens, use the tokens (`bg-panel`, `text-mute`) instead of hex values.

### Landing page

| Use            | Hex       |
| -------------- | --------- |
| Background     | `#16181D` |
| Card           | `#1F2026` |
| Text           | `#ECE9E2` |
| Secondary text | `#9B9CA6` |
| Accent         | `#FF4D6D` |

### Diagram palette (`src/lib/shapeStyle.ts`)

| Default | Red       | Orange    | Yellow    | Green     | Blue      | Purple    | Gray      |
| ------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| `paper` | `#F87171` | `#FB923C` | `#FACC15` | `#4ADE80` | `#60A5FA` | `#C084FC` | `#9CA3AF` |

These colours tell diagram items apart. Don't use them for buttons or navigation. Always pair colour with a label or icon.

## 4. Typography

| Area    | Headings            | Body            | Code           |
| ------- | ------------------- | --------------- | -------------- |
| App     | Space Grotesk       | Space Grotesk   | JetBrains Mono |
| Landing | Bricolage Grotesque | Instrument Sans | JetBrains Mono |

### Document text

| Style | Size   | Weight | Line height |
| ----- | ------ | ------ | ----------- |
| H1    | 2rem   | 700    | 1.2         |
| H2    | 1.6rem | 700    | 1.25        |
| H3    | 1.3rem | 700    | inherited   |
| H4    | 1.1rem | 700    | inherited   |
| Body  | 15px   | 400    | 1.75        |

Interface text is mostly `text-sm`. Use `text-xs` for hints and `text-lg` bold for section titles.

## 5. Shape, space and depth

| Element                     | Style          |
| --------------------------- | -------------- |
| Small buttons, inputs       | `rounded-md`   |
| Toolbar buttons, list cards | `rounded-lg`   |
| Floating toolbars, menus    | `rounded-xl`   |
| Dialogs                     | `rounded-2xl`  |
| Landing buttons and nav     | `rounded-full` |

- Spacing follows Tailwind's 4px scale.
- Page padding is `px-4`, rising to `md:px-8`.
- Separate areas with 1px `line` borders. Keep shadows for things that float, such as menus and dialogs.

## 6. Layout

| Screen              | Structure                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| Landing             | Centred `max-w-6xl` column: hero, live demo, how it works, features, prompts, pricing, FAQ, closing action |
| Sign in and sign up | Form beside an animated glow panel; the panel hides on small screens                                       |
| Dashboard           | 16rem sidebar, then templates and the file list                                                            |
| Template preview    | Read-only doc (2/5) beside the diagram, with Duplicate at top right                                        |
| Workspace           | Header with view switch; resizable doc and diagram panes (20–80%)                                          |
| Profile             | Sidebar, identity header, then rows of description and control                                             |

Below the `md` breakpoint the sidebar becomes a drawer and workspace panes stack.

## 7. Components

**Buttons**

- Primary: `pop` fill with `ink` text. Use one per area.
- Quiet: `mute` text, with `line` fill and `paper` text on hover.
- Destructive: red fill inside a bordered warning area, with a clear statement of what is lost.
- Disabled: reduced opacity or `line` fill.

**Inputs:** `panel` background, 1px `line` border, visible label or `aria-label`.

**Segmented control (Doc / Both / Diagram):** `panel` track with a `paper` pill that slides to the selected option.

**Canvas tools:** vertical bar at top left. Each button shows its shortcut: V select, R rectangle, O ellipse, A arrow, L line, D draw, T text, I icon.

**Floating controls:** history at bottom left, zoom at bottom right, shape options appear when something is selected.

**File row:** icon, name, last edited time and a `⋯` menu. A search box and sort menu sit above the list.

**Template card:** preview, name and one line of description. Diagram previews are drawn from the template's own shapes.

## 8. Diagrams

- Icon sizes: 32, 48 (default), 80.
- Text sizes: 16, 24, 40.
- Stroke widths: 1.2, 2 (default), 4.
- Fill styles: Outline (default), Pastel, Full, Shadow.
- The canvas has a dot grid. Labels sit under icons and inside boxes.
- Lay out flows left to right, or top to bottom for short chains.

## 9. Collaboration

- Each person gets a colour from: `#FF4D6D`, `#4DA3FF`, `#3DDC84`, `#FFD23F`, `#B388FF`, `#FF9F45`.
- Mouse pointers and text carets carry the person's name in that colour.
- Show a plain status while connecting, and say what to do if it fails.

## 10. Motion

- Motion explains a change: the view switch pill springs, drawers fade over 300ms, landing demos animate the product flow.
- New animation must stop or simplify under `prefers-reduced-motion`.

## 11. Voice

- Plain, short and direct. Use sentence case.
- Name the action on buttons: "Delete permanently", not "OK".
- Errors say what happened and what to do next: "Couldn't load your files. Refresh to try again."

## 12. Accessibility

- App screens show a 2px `pop` focus outline; the landing page uses `#8ECDF7`.
- Icon-only buttons need an `aria-label`.
- Menus and drawers close with Escape.
- Keep text readable on dark surfaces; avoid `mute` for essential text at very small sizes.
