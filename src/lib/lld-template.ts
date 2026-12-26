import type { Shape } from "@/lib/types";

const blue = "#60a5fa",
  yellow = "#facc15",
  violet = "#a78bfa",
  pink = "#FF4D6D",
  green = "#4ade80",
  gray = "#9ca3af",
  white = "#d5d8de";

// [id, icon, name, x, y, width, color, fields, methods]
const classes: [
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  string[],
  string[],
][] = [
  [
    "order",
    "file",
    "Order",
    10,
    100,
    270,
    pink,
    ["- orderId: long", "- items: List<OrderItem>"],
    ["+ addBook(book: Book, qty: int): void"],
  ],
  [
    "item",
    "package",
    "OrderItem",
    350,
    100,
    210,
    pink,
    ["- book: Book", "- quantity: int"],
    ["+ getSubtotal(): double"],
  ],
  [
    "book",
    "file",
    "Book",
    630,
    80,
    300,
    blue,
    [
      "# title: string",
      "# price: double",
      "# author: Author",
      "# publisher: Publisher",
    ],
    ["+ getDetails(): string"],
  ],
  [
    "author",
    "user",
    "Author",
    1020,
    40,
    200,
    violet,
    ["- name: string", "- bio: string"],
    [],
  ],
  [
    "publisher",
    "globe",
    "Publisher",
    1020,
    192,
    200,
    violet,
    ["- name: string", "- address: string"],
    [],
  ],
  [
    "payment",
    "card",
    "Payment",
    20,
    400,
    260,
    yellow,
    ["- amount: double"],
    ["+ pay(order: Order): boolean"],
  ],
  [
    "textbook",
    "file",
    "TextBook",
    560,
    400,
    200,
    green,
    ["- subject: string"],
    ["+ getDetails(): string"],
  ],
  [
    "novel",
    "file",
    "Novel",
    800,
    400,
    200,
    green,
    ["- genre: string"],
    ["+ getDetails(): string"],
  ],
];

// [x, y, width, height] of each arrow, then its label and where the label sits
const links: [number, number, number, number, string, number, number][] = [
  [280, 170, 70, 0, "contains", 289, 150],
  [560, 170, 70, 0, "refers to", 567, 150],
  [930, 108, 90, 0, "written by", 940, 88],
  [930, 232, 90, 0, "published by", 936, 212],
  [660, 400, 0, -140, "is a", 672, 322],
  [900, 400, 0, -140, "is a", 912, 322],
  [150, 400, 0, -160, "pays for", 162, 312],
];

// for text shapes, h is the font size
const text = (
  id: string,
  value: string,
  x: number,
  y: number,
  h: number,
  color: string,
): Shape => ({
  id,
  kind: "text",
  text: value,
  x,
  y,
  w: 0,
  h,
  color,
});

export const shapes: Shape[] = [
  ...classes.flatMap(([id, icon, name, x, y, w, color, fields, methods]) => {
    const sections = [fields, methods].filter((s) => s.length);
    const height =
      56 + sections.reduce((sum, s) => sum + s.length * 20 + 12, 0);
    const out: Shape[] = [
      { id, kind: "rect", x, y, w, h: height, color, fill: "pastel" },
      {
        id: `${id}-icon`,
        kind: "icon",
        text: icon,
        x: x + 12,
        y: y + 10,
        w: 36,
        h: 36,
        color,
        fill: "pastel",
      },
      text(`${id}-name`, name, x + 60, y + 19, 16, color),
    ];
    let top = y + 56;
    sections.forEach((lines, i) => {
      // a very thin box draws the divider
      out.push({
        id: `${id}-line-${i}`,
        kind: "rect",
        x,
        y: top,
        w,
        h: 1,
        color,
        fill: "pastel",
      });
      lines.forEach((line, k) =>
        out.push(
          text(`${id}-${i}-${k}`, line, x + 12, top + 9 + k * 20, 12, white),
        ),
      );
      top += lines.length * 20 + 12;
    });
    return out;
  }),
  ...links.flatMap(([x, y, w, h, label, lx, ly], i): Shape[] => [
    { id: `a-${i}`, kind: "arrow", x, y, w, h, color: gray },
    text(`n-${i}`, label, lx, ly, 12, gray),
  ]),
];

export const bounds = { x: -10, y: 20, w: 1250, h: 520 };

export const title = "Low-level design";

export const html = `
<br />
<h2>Bookstore design</h2>
<p>Customers order books and pay for them.</p>
<h2>Requirements</h2>
<ul>
<li><p>A customer can add books to an order, with a quantity.</p></li>
<li><p>The store sells textbooks and novels.</p></li>
<li><p>Every book shows its author and publisher.</p></li>
<li><p>An order can be paid for.</p></li>
</ul>
<h2>Classes</h2>
<ul>
<li><p><code>Order</code>: one purchase, made up of order items.</p></li>
<li><p><code>OrderItem</code>: a book and how many of it.</p></li>
<li><p><code>Book</code>: the details every book shares.</p></li>
<li><p><code>TextBook</code>: a book with a subject.</p></li>
<li><p><code>Novel</code>: a book with a genre.</p></li>
<li><p><code>Author</code>: who wrote a book.</p></li>
<li><p><code>Publisher</code>: who published a book.</p></li>
<li><p><code>Payment</code>: the amount paid for an order.</p></li>
</ul>
<h2>Relationships</h2>
<ul>
<li><p><strong>Composition:</strong> an order owns its items.</p></li>
<li><p><strong>Association:</strong> an item refers to a book, and a book to its author and publisher.</p></li>
<li><p><strong>Inheritance:</strong> textbooks and novels are books.</p></li>
<li><p><strong>Dependency:</strong> payment uses an order.</p></li>
</ul>
<h2>Key methods</h2>
<ul>
<li><p><code>addBook(book, qty)</code> adds an item to the order.</p></li>
<li><p><code>getSubtotal()</code> returns price times quantity.</p></li>
<li><p><code>getDetails()</code> describes a book; each subclass adds its own field.</p></li>
<li><p><code>pay(order)</code> returns whether the payment worked.</p></li>
</ul>
<h2>Open questions</h2>
<ul>
<li><p>Can a book have more than one author?</p></li>
<li><p>Should the price be saved on each order item?</p></li>
<li><p>What happens when a payment fails?</p></li>
</ul>
<br />
`;
