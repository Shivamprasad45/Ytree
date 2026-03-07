"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  Loader, Sprout, User, Users, Building2,
  ChevronRight, TreePine, Globe, ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    id: "USER",
    emoji: "🌱",
    headline: "I want to plant trees",
    subline: "Track your personal forest & see your real-world impact",
    badge: "Most popular",
    stat: "50K+ individuals growing forests",
    icon: User,
  },
  {
    id: "NGO",
    emoji: "🤝",
    headline: "We plant & maintain trees",
    subline: "Upload proof, manage plantations, receive funding",
    badge: "For organizations",
    stat: "200+ NGOs already on the platform",
    icon: Users,
  },
  {
    id: "CORPORATE",
    emoji: "🏢",
    headline: "Our company wants to sponsor trees",
    subline: "CSR dashboards, verified impact reports, tax documentation",
    badge: "For businesses",
    stat: "80+ companies offsetting emissions",
    icon: Building2,
  },
];

const TRUST_SIGNALS = [
  { icon: ShieldCheck, label: "No credit card required" },
  { icon: TreePine, label: "First tree is free" },
  { icon: Globe, label: "Active in 38 countries" },
];

export default function Register() {
  const router = useRouter();
  const { data: session } = useSession();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const searchParams = useSearchParams();

  if (session?.user) router.push("/");

  const activeRole = ROLES.find((r) => r.id === selectedRole);

  const handleGoogleSignIn = async () => {
    if (!selectedRole) {
      toast.error("Please choose how you'd like to use VanaGrow first");
      return;
    }
    setIsGoogleLoading(true);
    try {
      // Save role for the auth callback
      localStorage.setItem("userRole", selectedRole);
      const cookieConfig = "path=/; max-age=300; SameSite=Lax";
      document.cookie = `selected_role=${selectedRole}; ${cookieConfig}`;

      const referralCode = searchParams.get("referral");
      if (referralCode) {
        document.cookie = `referral_code=${referralCode}; ${cookieConfig}`;
        const tempEmail = `temp_${Date.now()}@example.com`;
        localStorage.setItem("tempEmail", tempEmail);
        await fetch("/api/store-referral", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: tempEmail, referralCode }),
        });
      }

      await signIn("google", { callbackUrl: "/Tree/Free_clam_tree" });
    } catch (error) {
      console.error("Google sign-in error:", error);
      toast.error("Failed to initiate Google sign-in");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2">

      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex flex-col relative bg-muted dark:border-r overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between h-full p-12">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-background/60 backdrop-blur rounded-xl border border-border">
              <Image src="/logo.png" alt="VanaGrow" width={36} height={36} className="drop-shadow" />
            </div>
            <span className="font-bold text-lg tracking-wide text-foreground">VanaGrow</span>
          </div>

          {/* Hero copy */}
          <div>
            <div className="flex items-center gap-2 mb-6 text-primary text-sm font-semibold uppercase tracking-widest">
              <Sprout className="w-4 h-4" />
              Start your journey today
            </div>

            <h1 className="text-5xl font-black leading-tight mb-4 text-foreground">
              Your Forest<br />
              <span className="text-primary">Starts Here</span>
            </h1>

            <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
              Create your account in 10 seconds and claim your first free tree. No credit card needed.
            </p>

            {/* Trust signals */}
            <div className="mt-10 flex flex-col gap-3">
              {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-background/60 border border-border flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm text-foreground font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom quote */}
          <p className="text-muted-foreground/60 text-xs italic border-t border-border pt-6">
            &quot;The best time to plant a tree was 20 years ago. The second best time is now.&quot;
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex items-center justify-center py-10 px-6 lg:px-10 bg-background overflow-y-auto">
        <div className="w-full max-w-[420px] space-y-6">

          {/* Mobile logo */}
          <div className="flex flex-col items-center text-center lg:hidden">
            <Image src="/logo.png" alt="VanaGrow" width={52} height={52} className="mb-3" />
            <h1 className="text-xl font-bold text-foreground">Create your account</h1>
            <p className="text-sm text-muted-foreground mt-1">Your forest starts here 🌱</p>
          </div>

          {/* Heading */}
          <div className="hidden lg:block">
            <h2 className="text-2xl font-black text-foreground">
              How will you use VanaGrow?
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Pick the option that fits — you can always switch later.
            </p>
          </div>
          <div className="lg:hidden text-left">
            <h2 className="text-lg font-black text-foreground">
              How will you use VanaGrow?
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pick the option that fits you best.
            </p>
          </div>

          {/* Role cards */}
          <div className="grid gap-3">
            {ROLES.map((role) => {
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={cn(
                    "w-full text-left rounded-2xl border-2 p-4 transition-all duration-200",
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20 ring-offset-1 ring-offset-background"
                      : "border-border bg-muted/30 hover:bg-muted/60 hover:border-primary/30"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 transition-colors",
                      isSelected ? "bg-primary/10" : "bg-muted"
                    )}>
                      {role.emoji}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-foreground">
                          {role.headline}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                          {role.badge}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {role.subline}
                      </p>

                      {isSelected && (
                        <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1 animate-in fade-in slide-in-from-top-1 duration-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                          {role.stat}
                        </p>
                      )}
                    </div>

                    {/* Radio indicator */}
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 transition-all flex items-center justify-center",
                      isSelected ? "border-primary bg-primary" : "border-border"
                    )}>
                      {isSelected && (
                        <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* CTA */}
          <div className="space-y-3 pt-1">
            <Button
              variant="outline"
              className={cn(
                "w-full h-12 text-sm font-bold rounded-2xl border-2 transition-all duration-200 flex items-center justify-center gap-3",
                !selectedRole && "opacity-50 grayscale cursor-not-allowed",
                selectedRole && "border-primary/20 "
              )}
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || !selectedRole}
            >
              {isGoogleLoading ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Image src="/google.svg" alt="Google" width={20} height={20} />
              )}
              {selectedRole ? "Sign up with Google" : "Select an option above to continue"}
              {selectedRole && !isGoogleLoading && (
                <ChevronRight className="w-4 h-4 ml-auto opacity-60" />
              )}
            </Button>

            {/* Reassurance */}
            {selectedRole && (
              <p className="text-center text-[11px] text-muted-foreground animate-in fade-in duration-300">
                Creating account as{" "}
                <span className="font-semibold text-foreground">
                  {activeRole?.headline.toLowerCase()}
                </span>
                . Free forever — no card needed.
              </p>
            )}

            {/* Divider */}
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 text-[11px] text-muted-foreground uppercase tracking-wider">
                  Already have an account?
                </span>
              </div>
            </div>

            <Link
              href="/login"
              className="flex items-center justify-center gap-2 w-full h-11 rounded-2xl border-2 border-border text-sm font-semibold text-foreground hover:bg-muted/50 transition-colors"
            >
              Log in instead
            </Link>
          </div>

          {/* Corporate partnership */}
          <div className="text-center pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Looking for a larger partnership?{" "}
              <Link href="/patnerShip" className="text-primary font-semibold hover:underline">
                Apply here →
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}