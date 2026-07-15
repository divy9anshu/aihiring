"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function ProfilePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/login");
        return;
      }

      setEmail(data.user.email || "");
      setName(data.user.user_metadata?.full_name || "");
      setImage(data.user.user_metadata?.avatar_url || "");
      setReady(true);
    });
  }, [router]);

  const handleSave = async () => {
    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: name,
        avatar_url: image,
      },
    });

    setMessage(error ? error.message : "Profile updated.");
  };

  if (!ready) {
    return (
      <main className="min-h-screen bg-[#f6f8f4] px-6 pt-32 text-center">
        <p className="font-semibold text-gray-700">Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-6 pt-28">
      <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
        Profile
      </p>
      <h1 className="mt-3 text-3xl font-bold">Edit profile</h1>
      <p className="mt-2 text-gray-600">{email}</p>

      <div className="mt-8 space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <label className="block">
          <span className="text-sm font-semibold text-gray-800">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name"
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-gray-800">
            Profile image URL
          </span>
          <input
            type="text"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <button
          onClick={handleSave}
          className="rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800"
        >
          Save changes
        </button>

        {message && <p className="text-sm text-gray-600">{message}</p>}
      </div>
    </main>
  );
}
