import toast from "react-hot-toast";

const STYLES = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-dasharray",
  "stroke-linecap",
  "stroke-linejoin",
  "opacity",
  "filter",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
];

// an exported SVG can't see your CSS variables, so copy the final styles onto it
function inline(from: Element, to: Element) {
  const computed = getComputedStyle(from);
  STYLES.forEach((p) =>
    (to as SVGElement).style.setProperty(p, computed.getPropertyValue(p)),
  );
  Array.from(from.children).forEach((c, i) => inline(c, to.children[i]));
}

// put the app font inside the image, or the text falls back to a system font
async function fontCss(family: string) {
  const clean = (s: string) => s.replace(/["']/g, "").trim();
  const name = clean(family.split(",")[0]);
  const out: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRule[] = [];
    try {
      rules = Array.from(sheet.cssRules);
    } catch {
      // a stylesheet from another site that can't be read
    }
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      if (clean(rule.style.getPropertyValue("font-family")) !== name) continue;
      const url = rule.style
        .getPropertyValue("src")
        .match(/url\(["']?([^"')]+)/)?.[1];
      if (!url) continue;
      const blob = await (
        await fetch(new URL(url, sheet.href ?? location.href))
      ).blob();
      const data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
      out.push(rule.cssText.replace(/url\([^)]+\)/, `url(${data})`));
    }
  }
  return out.join("\n");
}

export async function exportCanvas(
  svg: SVGSVGElement,
  content: SVGGElement,
  type: "png" | "jpeg",
) {
  try {
    const box = content.getBBox();
    if (!box.width || !box.height) return toast.error("Nothing to export yet.");
    const pad = 32;
    const w = box.width + pad * 2;
    const h = box.height + pad * 2;
    const scale = Math.min(3, 8000 / Math.max(w, h));

    const defs = svg.querySelector("defs")!;
    const defsCopy = defs.cloneNode(true) as SVGDefsElement;
    inline(defs, defsCopy);
    const copy = content.cloneNode(true) as SVGGElement;
    inline(content, copy);
    copy.removeAttribute("transform"); // ignore the current pan and zoom
    // drop selection boxes, handles and the text input
    copy
      .querySelectorAll(
        ':scope > [stroke="var(--color-pop)"], :scope > [fill="var(--color-pop)"], foreignObject',
      )
      .forEach((el) => el.remove());

    let el: Element | null = svg;
    let background = "rgba(0, 0, 0, 0)";
    while (el && background === "rgba(0, 0, 0, 0)") {
      background = getComputedStyle(el).backgroundColor;
      el = el.parentElement;
    }

    const out = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    out.setAttribute("width", String(w * scale));
    out.setAttribute("height", String(h * scale));
    out.setAttribute("viewBox", `${box.x - pad} ${box.y - pad} ${w} ${h}`);
    const style = document.createElementNS(out.namespaceURI, "style");
    // embed every font the diagram uses, not only the app font
    const families = new Set(
      [svg, ...content.querySelectorAll("text")].map(
        (t) => getComputedStyle(t).fontFamily,
      ),
    );
    style.textContent = (await Promise.all([...families].map(fontCss))).join(
      "\n",
    );
    out.append(style, defsCopy, copy);

    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(out))}`;
    await img.decode();

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const link = document.createElement("a");
    link.href = canvas.toDataURL(`image/${type}`, 0.95);
    link.download = `diagram.${type === "jpeg" ? "jpg" : "png"}`;
    link.click();
    toast.success("Diagram downloaded", { id: "download-diagram" });
  } catch {
    toast.error("Couldn't export the diagram.");
  }
}
