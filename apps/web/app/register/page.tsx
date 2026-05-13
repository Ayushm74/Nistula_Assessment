"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ token: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form))
      });
      localStorage.setItem("nistula_token", result.token);
      toast.success("Admin account created");
      router.push("/admin");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    }
  }
  return (
    <main className="grid min-h-screen place-items-center bg-[#130b08] p-4">
      <form onSubmit={register} className="glass w-full max-w-md rounded-lg p-8">
        <h1 className="font-playfair text-4xl">Create Admin</h1>
        <div className="mt-8 grid gap-3">
          <input className="field" name="name" placeholder="Name" required />
          <input className="field" name="email" type="email" placeholder="Email" required />
          <input className="field" name="password" type="password" placeholder="Password" required />
          <button className="btn-primary" type="submit">Register</button>
          <Link className="text-center text-sm text-white/62" href="/login">Already have access?</Link>
        </div>
      </form>
    </main>
  );
}
