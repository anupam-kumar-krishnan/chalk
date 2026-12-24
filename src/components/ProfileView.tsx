"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createAuthClient } from "better-auth/react";
import UpgradeModal from "@/components/UpgradeModal";

const authClient = createAuthClient();

const input =
  "w-full border border-line bg-panel px-3 py-2.5 text-sm text-paper outline-none focus:border-pop disabled:text-mute";
const primary =
  "bg-pop px-5 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

// heading on the left, controls on the right
function Row({
  title,
  about,
  children,
}: {
  title: string;
  about: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-5 border-b border-line px-4 py-8 md:px-8 xl:grid-cols-[18rem_minmax(0,42rem)] xl:gap-12">
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="mt-1 text-sm text-mute">{about}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

// shrink the picture to a small square so it can be stored on the user record
async function toAvatar(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  canvas
    .getContext("2d")!
    .drawImage(
      img,
      (img.width - side) / 2,
      (img.height - side) / 2,
      side,
      side,
      0,
      0,
      96,
      96,
    );
  return canvas.toDataURL("image/jpeg", 0.75);
}

type Props = {
  name: string;
  email: string;
  image: string | null;
  plan: "free" | "pro";
};
type Note = { ok: boolean; text: string } | null;

const Message = ({ note }: { note: Note }) => (
  <p
    role="status"
    className={`mt-3 text-sm ${note?.ok ? "text-green-400" : "text-pop"}`}
  >
    {note?.text}
  </p>
);

export default function ProfileView(props: Props) {
  const router = useRouter();
  const [name, setName] = useState(props.name);
  const [image, setImage] = useState(props.image);
  const [saved, setSaved] = useState({ name: props.name, image: props.image });
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [profileNote, setProfileNote] = useState<Note>(null);
  const [passwordNote, setPasswordNote] = useState<Note>(null);
  const [deleteNote, setDeleteNote] = useState<Note>(null);
  const [upgrade, setUpgrade] = useState(false);
  const [busy, setBusy] = useState(false);
  const pro = props.plan === "pro";

  useEffect(() => {
    authClient.listAccounts().then(({ data }) => {
      if (data) setHasPassword(data.some((a) => a.providerId === "credential"));
    });
  }, []);

  const run = async (
    action: () => Promise<{ error: { message?: string } | null }>,
    setNote: (n: Note) => void,
    success: string,
  ) => {
    setBusy(true);
    setNote(null);
    try {
      const { error } = await action();
      setNote(
        error
          ? { ok: false, text: error.message ?? "Something went wrong." }
          : { ok: true, text: success },
      );
      return !error;
    } catch {
      setNote({ ok: false, text: "Couldn’t reach the server. Try again." });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await run(
      () => authClient.updateUser({ name: name.trim(), image }),
      setProfileNote,
      "Profile updated.",
    );
    if (ok) {
      setSaved({ name: name.trim(), image });
      router.refresh();
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm)
      return setPasswordNote({
        ok: false,
        text: "The new passwords don’t match.",
      });
    const ok = await run(
      () =>
        authClient.changePassword({
          currentPassword: current,
          newPassword: next,
          revokeOtherSessions: true,
        }),
      setPasswordNote,
      "Password changed.",
    );
    if (ok) {
      setCurrent("");
      setNext("");
      setConfirm("");
    }
  };

  const deleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !window.confirm(
        "Delete your account and all your files? This can’t be undone.",
      )
    )
      return;
    const ok = await run(
      () =>
        authClient.deleteUser(hasPassword ? { password: deletePassword } : {}),
      setDeleteNote,
      "Account deleted.",
    );
    if (ok) window.location.href = "/login";
  };

  return (
    <>
      <header className="flex flex-wrap items-center gap-5 border-b border-line bg-panel/40 px-4 py-8 md:px-8">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt="Your avatar"
            referrerPolicy="no-referrer"
            className="h-24 w-24 shrink-0 border-2 border-pop object-cover"
          />
        ) : (
          <span className="flex h-24 w-24 shrink-0 items-center justify-center bg-pop text-4xl font-bold text-ink">
            {(name || props.email).charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-bold">{saved.name}</h1>
            <span className="border border-pop px-2 py-0.5 text-xs font-bold tracking-wide text-pop uppercase">
              {pro ? "Pro" : "Free"}
            </span>
          </div>
          <p className="mt-1 mb-3 truncate text-sm text-mute">{props.email}</p>
          <label className="inline-block cursor-pointer border border-line px-4 py-2 text-sm hover:bg-line">
            Change photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  setImage(await toAvatar(file));
                  setProfileNote(null);
                } catch {
                  setProfileNote({
                    ok: false,
                    text: "Couldn’t read that image.",
                  });
                }
              }}
            />
          </label>
          <span className="ml-3 text-xs text-mute">
            {image !== saved.image && "Save changes to keep the new photo."}
          </span>
        </div>
      </header>

      <Row title="Profile" about="Your name is shown to people you work with.">
        <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-mute">Name</span>
            <input
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={input}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-mute">Email</span>
            <input value={props.email} disabled className={input} />
          </label>
          <div className="sm:col-span-2">
            <button
              className={primary}
              disabled={
                busy ||
                !name.trim() ||
                (name.trim() === saved.name && image === saved.image)
              }
            >
              Save changes
            </button>
            <Message note={profileNote} />
          </div>
        </form>
      </Row>

      <Row title="Plan" about="Your current subscription tier.">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-l-4 border-line border-l-pop bg-panel p-5">
          <div>
            <p className="text-lg font-bold">{pro ? "Pro" : "Free"}</p>
            <p className="text-sm text-mute">
              {pro ? "You’re on the Pro tier." : "Includes up to 3 files."}
            </p>
          </div>
          {!pro && (
            <button onClick={() => setUpgrade(true)} className={primary}>
              Upgrade to Pro
            </button>
          )}
        </div>
      </Row>

      <Row
        title="Password"
        about="Changing it signs you out on your other devices."
      >
        {hasPassword === false ? (
          <p className="text-sm text-mute">
            You sign in with Google, so there’s no Chalk password to reset.
          </p>
        ) : (
          <form onSubmit={changePassword} className="max-w-md space-y-4">
            {(
              [
                ["Current password", current, setCurrent, "current-password"],
                ["New password", next, setNext, "new-password"],
                ["Confirm new password", confirm, setConfirm, "new-password"],
              ] as const
            ).map(([label, value, set, auto]) => (
              <label key={label} className="block text-sm">
                <span className="mb-1 block text-mute">{label}</span>
                <input
                  type="password"
                  required
                  minLength={auto === "new-password" ? 8 : undefined}
                  autoComplete={auto}
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  className={input}
                />
              </label>
            ))}
            <button className={primary} disabled={busy || !hasPassword}>
              Reset password
            </button>
            <Message note={passwordNote} />
          </form>
        )}
      </Row>

      <Row
        title="Delete account"
        about="Permanently removes your account and every file you own."
      >
        <div className="border border-red-500/40 bg-red-500/5 p-5">
          <p className="mb-4 text-sm text-red-400">This can’t be undone.</p>
          <form
            onSubmit={deleteAccount}
            className="flex flex-col gap-3 sm:flex-row"
          >
            {hasPassword && (
              <input
                type="password"
                required
                aria-label="Password to confirm deletion"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className={input}
              />
            )}
            <button
              disabled={busy || hasPassword === null}
              className="shrink-0 bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
            >
              Delete account
            </button>
          </form>
          <Message note={deleteNote} />
        </div>
      </Row>
      {upgrade && <UpgradeModal onClose={() => setUpgrade(false)} />}
    </>
  );
}
