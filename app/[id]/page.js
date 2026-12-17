"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:4000";

export default function MoviePage() {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [customer, setCustomer] = useState("");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [notFoundError, setNotFoundError] = useState("");

  const fetchMovie = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/movies/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setNotFoundError(data.error || "Couldn't find movie");
        setMovie(null);
      } else {
        setNotFoundError("");
        setMovie(data);
      }
    } catch {
      setNotFoundError("Couldn't connect to server");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchTickets = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/movies/${id}/tickets`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch {}
  }, [id]);

  useEffect(() => {
    fetchMovie();
    fetchTickets();
  }, [fetchMovie, fetchTickets]);

  const handleBuy = async () => {
    setSuccess("");
    setError("");

    const trimmed = customer.trim();
    if (!trimmed) {
      setError("Enter Name");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/movies/${id}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: trimmed }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`${trimmed}, your ticket number: ${data.id}`);
        setCustomer("");
      } else {
        setError(data.error || "Алдаа гарлаа");
      }

      fetchMovie();
      fetchTickets();
    } catch {
      setError("Couldn't connect to server");
    }
  };

  const handleCancel = async (ticketId) => {
    setSuccess("");
    setError("");

    try {
      const res = await fetch(`${API_URL}/tickets/${ticketId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "There was an error with cancelling");
      } else {
        fetchMovie();
        fetchTickets();
      }
    } catch {
      setError("Couldn't connect to server");
    }
  };

  return (
    <main className="min-h-screen bg-stone-100 px-5 py-10 text-stone-900">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="font-semibold text-stone-500 hover:text-stone-900"
        >
          ← All movies
        </Link>

        {loading && <p className="mt-6 text-stone-500">Loading...</p>}

        {!loading && notFoundError && (
          <p className="mt-6 rounded-xl bg-red-100 px-4 py-3 text-red-700">
            {notFoundError}
          </p>
        )}

        {movie && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-[240px_1fr]">
              <div className="flex h-56 items-center justify-center rounded-2xl bg-stone-900 text-8xl sm:h-auto">
                {movie.emoji || "🎬"}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h1 className="text-3xl font-bold">{movie.title}</h1>
                {movie.seats > 0 ? (
                  <p className="mt-1 text-stone-500">
                    Seats available: {movie.seats}
                  </p>
                ) : (
                  <p className="mt-1 font-semibold text-red-600">
                    No available seats
                  </p>
                )}

                <input
                  type="text"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && movie.seats > 0) handleBuy();
                  }}
                  placeholder="Name"
                  className="mt-6 w-full rounded-xl border border-stone-300 px-4 py-3"
                />

                <button
                  onClick={handleBuy}
                  disabled={movie.seats <= 0}
                  className="mt-3 w-full rounded-xl bg-stone-900 py-3 font-semibold text-white transition hover:bg-stone-700 disabled:bg-stone-200 disabled:text-stone-400"
                >
                  Buy ticket
                </button>

                {success && (
                  <p className="mt-3 rounded-xl bg-green-100 px-4 py-3 text-green-800">
                    {success}
                  </p>
                )}

                {error && (
                  <p className="mt-3 rounded-xl bg-red-100 px-4 py-3 text-red-700">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-bold">
                Attending people: ({tickets.length})
              </h2>

              {tickets.length === 0 && (
                <p className="mt-3 text-stone-500">
                  So far no one has bought tickets
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm"
                  >
                    <span>
                      <span className="font-bold text-stone-400">
                        No: {ticket.id}
                      </span>{" "}
                      {ticket.customer}
                    </span>
                    <button
                      onClick={() => handleCancel(ticket.id)}
                      title="Cancel"
                      className="text-stone-400 transition hover:text-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
