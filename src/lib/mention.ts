import Mention from "@tiptap/extension-mention";

type Person = { id: string; name: string };

const fileId = () => new URLSearchParams(window.location.search).get("id");

// loaded once each time you type "@", not on every letter
let cache: Promise<Person[]> | null = null;
const load = () =>
  (cache ??= fetch(`/api/files/${fileId()}/mentions`)
    .then((res) => (res.ok ? res.json() : []))
    .catch(() => []));

export const mention = Mention.configure({
  HTMLAttributes: { class: "font-medium text-pop" },
  suggestion: {
    items: async ({ query }) =>
      (await load())
        .filter((p: Person) =>
          p.name.toLowerCase().includes(query.toLowerCase()),
        )
        .slice(0, 6),
    command: ({ editor, range, props }) => {
      const { id, label } = props as { id: string; label: string };
      editor
        .chain()
        .focus()
        .insertContentAt(range, [
          { type: "mention", attrs: { id, label } },
          { type: "text", text: " " },
        ])
        .run();
      fetch(`/api/files/${fileId()}/mentions`, {
        method: "POST",
        body: JSON.stringify({ userId: id }),
      });
    },
    render: () => {
      let box: HTMLDivElement | undefined;
      let index = 0;
      let props: any; // eslint-disable-line @typescript-eslint/no-explicit-any

      const pick = (i: number) => {
        const p: Person | undefined = props?.items[i];
        if (p) props.command({ id: p.id, label: p.name });
      };
      const draw = () => {
        if (!box) return;
        const rect = props.clientRect?.();
        if (rect) {
          box.style.left = `${Math.min(rect.left, window.innerWidth - 230)}px`;
          // opens upwards when there's no room below
          box.style.top = `${rect.bottom + 220 > window.innerHeight ? rect.top - 6 : rect.bottom + 6}px`;
          box.style.transform =
            rect.bottom + 220 > window.innerHeight ? "translateY(-100%)" : "";
        }
        box.replaceChildren(
          ...props.items.map((p: Person, i: number) => {
            const b = document.createElement("button");
            b.textContent = p.name;
            b.className = `block w-full truncate rounded-md px-3 py-1.5 text-left ${i === index ? "bg-line" : ""}`;
            b.onmousedown = (e) => {
              e.preventDefault();
              pick(i);
            };
            return b;
          }),
        );
        box.hidden = !props.items.length;
      };

      return {
        onBeforeStart: () => {
          cache = null;
          box?.remove();
          box = document.createElement("div");
          box.className =
            "fixed z-50 w-56 rounded-lg border border-line bg-panel p-1 text-sm text-paper shadow-lg";
          box.hidden = true;
          document.body.append(box);
        },
        onStart: (next) => {
          props = next;
          index = 0;
          draw();
        },
        onUpdate: (next) => {
          props = next;
          index = 0;
          draw();
        },
        onKeyDown: ({ event }) => {
          if (!box || box.hidden) return false;
          const n = props.items.length;
          if (event.key === "Escape") box.hidden = true;
          else if (event.key === "Enter") pick(index);
          else if (event.key === "ArrowDown") {
            index = (index + 1) % n;
            draw();
          } else if (event.key === "ArrowUp") {
            index = (index + n - 1) % n;
            draw();
          } else return false;
          return true;
        },
        onExit: () => {
          box?.remove();
          box = undefined;
        },
      };
    },
  },
});
