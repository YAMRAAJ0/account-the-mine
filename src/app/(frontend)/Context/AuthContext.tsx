"use client";
import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from "react";

interface User {
  email: string;
  [key: string]: any;
}

interface OtpChallenge {
  challengeId: string;
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  resendOtp: () => Promise<boolean>;
  cancelOtp: () => void;
  otpChallenge: OtpChallenge | null;
  infoMessage: string;
  logout: () => void;
  isLoading: boolean;
  error: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [otpChallenge, setOtpChallenge] = useState<OtpChallenge | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.otpRequired && data.challengeId) {
        setOtpChallenge({
          challengeId: data.challengeId,
          email: data.email || email,
          expiresInMinutes: data.expiresInMinutes || 10,
          resendCooldownSeconds: data.resendCooldownSeconds || 30,
        });
        setInfoMessage(data.message || `OTP sent to ${data.email || email}.`);
      } else if (res.ok && data.token) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        window.location.href = "/";
      } else {
        setError(data.message || "Login failed.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(
    async (otp: string) => {
      if (!otpChallenge?.challengeId) {
        setError("OTP session expired. Please sign in again.");
        return;
      }

      setError("");
      setInfoMessage("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/users/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            challengeId: otpChallenge.challengeId,
            otp: otp.replace(/\D/g, ""),
          }),
        });

        const data = await res.json();

        if (res.ok && data.token) {
          setUser(data.user);
          setToken(data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("token", data.token);
          setOtpChallenge(null);
          window.location.href = "/";
        } else {
          setError(data.message || "Invalid OTP code.");
        }
      } catch {
        setError("Unable to verify OTP right now.");
      } finally {
        setIsLoading(false);
      }
    },
    [otpChallenge],
  );

  const resendOtp = useCallback(async (): Promise<boolean> => {
    if (!otpChallenge?.challengeId) return false;

    setError("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/users/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: otpChallenge.challengeId }),
      });

      const data = await res.json();

      if (res.ok && data.challengeId) {
        setOtpChallenge({
          challengeId: data.challengeId,
          email: data.email || otpChallenge.email,
          expiresInMinutes: data.expiresInMinutes || 10,
          resendCooldownSeconds: data.resendCooldownSeconds || 30,
        });
        setInfoMessage(data.message || "A new OTP has been sent.");
        return true;
      }
      setError(data.message || "Could not resend OTP.");
      return false;
    } catch {
      setError("Unable to resend OTP right now.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [otpChallenge]);

  const cancelOtp = useCallback(() => {
    setOtpChallenge(null);
    setError("");
    setInfoMessage("");
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setOtpChallenge(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        verifyOtp,
        resendOtp,
        cancelOtp,
        otpChallenge,
        infoMessage,
        logout,
        isLoading,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
