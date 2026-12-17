"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const API_URL = "http://localhost:4000";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(`${API_URL}/movies`);
        if (!res.ok) throw new Error("Серверээс кино татаж чадсангүй");
        const data = await res.json();
        setMovies(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Couldn't connect to server",
        );
      }
    };

    fetchMovies();
  }, []);

  return (
    <main className="min-h-screen bg-stone-100 px-5 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Movie theatre</h1>
        <p className="mt-1 text-stone-500">Choose and buy your tickets</p>

        {error && (
          <p className="mt-6 rounded-xl bg-red-100 px-4 py-3 text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {movies.map((movie) => (
            <Link
              key={movie.id}
              href={`/${movie.id}`}
              className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-40 items-center justify-center bg-stone-900 text-6xl">
                {movie.emoji || "🎬"}
              </div>
              <div className="p-4">
                <h2 className="text-lg font-bold">{movie.title}</h2>
                {movie.seats > 0 ? (
                  <p className="mt-1 text-stone-500">
                    Seats available: {movie.seats}
                  </p>
                ) : (
                  <p className="mt-1 font-semibold text-red-600">
                    No available seats
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
