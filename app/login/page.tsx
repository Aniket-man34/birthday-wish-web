"use client";

import { useActionState } from "react";
import { motion } from "framer-motion";
import { Lock, Mail } from "lucide-react";
import { login } from "@/actions/auth";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center px-5">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-charcoal to-background" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-accent-purple/20 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <GlassCard className="p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue shadow-glow">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold">Admin Sign In</h1>
            <p className="mt-1 text-sm text-white/50">
              Restricted area. Authorized access only.
            </p>
          </div>

          <form action={formAction} className="space-y-4">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                name="email"
                placeholder="Email"
                required
                autoComplete="email"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-white outline-none transition-all placeholder:text-white/30 focus:border-accent-purple/50 focus:ring-2 focus:ring-accent-purple/20"
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                type="password"
                name="password"
                placeholder="Password"
                required
                autoComplete="current-password"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-white outline-none transition-all placeholder:text-white/30 focus:border-accent-purple/50 focus:ring-2 focus:ring-accent-purple/20"
              />
            </div>

            {state?.error && (
              <p className="text-sm text-red-400">{state.error}</p>
            )}

            <Button type="submit" loading={pending} className="w-full">
              Sign In
            </Button>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
