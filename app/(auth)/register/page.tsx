"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { registerUser } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI State
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Frontend Validation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 2. Register the user via Django/Djoser
      await registerUser({
        username,
        password,
        first_name: firstName,
        last_name: lastName
      });

      // 3. Auto-Login: Immediately authenticate via NextAuth
      const loginResult = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (loginResult?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setIsLoading(false);

      if (err.response?.data) {
        const data = err.response.data;
        if (data.username) {
          setError(`Username: ${data.username[0]}`);
        } else if (data.password) {
          setError(`Password: ${data.password[0]}`);
        } else {
          setError("Failed to create account. Please try again.");
        }
      } else {
        setError("Network error. Is the Django server running?");
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-8 sm:p-12 gregori-card">
      <div className="mb-10 text-center">
        <h2 className="text-4xl mb-3">Create Account</h2>
        <p className="text-sm font-light text-muted">
          Join SmartSeason to start monitoring your assigned fields.
        </p>
      </div>

      {/* Error Message Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 leading-relaxed font-medium">
            {error}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="gregori-label" htmlFor="first-name">
              First Name
            </label>
            <input
              id="first-name"
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={isLoading}
              placeholder="First name"
              className="gregori-input disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div>
            <label className="gregori-label" htmlFor="last-name">
              Last Name
            </label>
            <input
              id="last-name"
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={isLoading}
              placeholder="Last name"
              className="gregori-input disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="gregori-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            placeholder="Choose a username"
            className="gregori-input disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="gregori-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            placeholder="Create a secure password"
            className="gregori-input disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="gregori-label" htmlFor="confirm-password">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isLoading}
            placeholder="Type your password again"
            className="gregori-input disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="gregori-btn w-full mt-12 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            "Sign Up"
          )}
        </button>
      </form>

      <div className="mt-8 text-center pt-8 border-t border-border">
        <span className="text-sm font-light text-muted">
          Already have an account?{" "}
        </span>
        <Link
          href="/login"
          className="text-xs font-semibold tracking-[0.15em] uppercase text-gregori-green hover:opacity-70 transition-opacity"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}