"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form))
      });
      localStorage.setItem("nistula_token", result.token);
      toast.success("Welcome back");
      router.push("/admin");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    }
  }
  return (
    <main className="grid min-h-screen place-items-center bg-[#130b08] p-4">
      <form onSubmit={login} className="glass w-full max-w-md rounded-lg p-8">
        <h1 className="font-playfair text-4xl">Admin Login</h1>
        <div className="mt-8 grid gap-3">
          <input className="field" name="email" type="email" placeholder="Email" required />
          <input className="field" name="password" type="password" placeholder="Password" required />
          <button className="btn-primary" type="submit">Login</button>
          <Link className="text-center text-sm text-white/62" href="/register">Create an admin account</Link>
        </div>
      </form>
    </main>
  );
}
