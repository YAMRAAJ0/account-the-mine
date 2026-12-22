// src/app/(frontend)/login/page.tsx
"use client";
import LoginForm from "./LoginForm";
import { AuthProvider } from "../Context/AuthContext";

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
}
