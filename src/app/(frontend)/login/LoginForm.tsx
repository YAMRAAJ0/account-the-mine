"use client";
import React, { useState } from "react";
import { FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../Context/AuthContext"; // ✅ Import Context

const LoginForm = () => {
  const { login, isLoading, error } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const toggleShowPassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/login.jpeg')" }} // ✅ Fullscreen background
    >
      <div className="w-full max-w-md mx-4 p-8 rounded-2xl shadow-lg bg-black/50 backdrop-blur-md text-white">
        <h1 className="text-3xl font-bold mb-8 text-center">JODHPUR MINES</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div>
            <label className="block font-semibold mb-2">Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={email.split("@")[0]}
              onChange={(e) => {
                const username = e.target.value.toLowerCase().trim();
                setEmail(username.includes("@") ? username : `${username}@gmail.com`);
              }}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 text-black focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block font-semibold mb-2">Password</label>
            <div className="flex items-center border rounded-lg overflow-hidden">
              <span className="px-3 text-gray-500">
                <FaLock />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-black focus:outline-none"
                required
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSubmit(e); // ✅ Submit on Enter
                }}
              />
              <button
                type="button"
                onClick={toggleShowPassword}
                className="px-3 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
          >
            {isLoading ? "Logging in..." : "ACCESS LEDGER SYSTEM"}
          </button>

          {/* Error Message */}
          {error && (
            <p className="text-red-500 text-center font-medium mt-2">{error}</p>
          )}
        </form>

        <footer className="mt-6 text-center text-gray-400 text-sm">
          &copy; 2025 Jodhpur Mining Corporation. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default LoginForm;
