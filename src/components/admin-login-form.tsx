"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Login failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to login right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
      <h1 className="font-serif text-3xl text-[var(--ink)]">Admin Login</h1>
      <label className="space-y-2 text-sm text-[var(--muted)]">
        Username
        <input name="username" type="text" required className="field" defaultValue="admin" />
      </label>
      <label className="space-y-2 text-sm text-[var(--muted)]">
        Dashboard Password
        <input name="password" type="password" required className="field" />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--surface)] disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign In"}
      </button>
      {error ? <p className="rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
