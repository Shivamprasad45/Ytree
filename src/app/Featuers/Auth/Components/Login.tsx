/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  Loader, Sprout, User, Users, Building2,
  ChevronRight, TreePine, Globe,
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

export default function Login() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const savedRole = localStorage.getItem("userRole");
    if (savedRole && ROLES.find((r) => r.id === savedRole)) {
      setSelectedRole(savedRole);
    }
  }, []);

  if (session?.user) router.push("/");

  const activeRole = ROLES.find((r) => r.id === selectedRole);

  const handleGoogleSignIn = async () => {
    if (!selectedRole) {
      toast.error("Please choose how you'd like to use VanaGrow first");
      return;
    }
    setIsGoogleLoading(true);
    try {
      localStorage.setItem("userRole", selectedRole);
      const cookieConfig = "path=/; max-age=300; SameSite=Lax";
      document.cookie = `selected_role=${selectedRole}; ${cookieConfig}`;
      const referralCode = searchParams.get("referral");
      if (referralCode) document.cookie = `referral_code=${referralCode}; ${cookieConfig}`;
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
              <Globe className="w-4 h-4" />
              Real trees. Real impact.
            </div>

            <h1 className="text-5xl font-black leading-tight mb-4 text-foreground">
              Grow Your<br />
              <span className="text-primary">Own Forest</span>
            </h1>

            <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
              Join 50,000+ people restoring the planet — one verified tree at a time.
            </p>

            {/* Social proof strip */}
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { icon: TreePine, stat: "2.4M+", label: "Trees planted" },
                { icon: Globe,    stat: "38",    label: "Countries"     },
                { icon: Users,    stat: "50K+",  label: "Community"     },
              ].map(({ icon: Icon, stat, label }) => (
                <div
                  key={label}
                  className="bg-background/60 backdrop-blur rounded-2xl p-4 text-center border border-border"
                >
                  <Icon className="w-5 h-5 mx-auto mb-2 text-primary" />
                  <div className="text-xl font-black text-foreground">{stat}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom quote */}
          <p className="text-muted-foreground/60 text-xs italic border-t border-border pt-6">
            "The best time to plant a tree was 20 years ago. The second best time is now."
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex items-center justify-center py-10 px-6 lg:px-10 bg-background overflow-y-auto">
        <div className="w-full max-w-[420px] space-y-6">

          {/* Mobile logo */}
          <div className="flex flex-col items-center text-center lg:hidden">
            <Image src="/logo.png" alt="VanaGrow" width={52} height={52} className="mb-3" />
            <h1 className="text-xl font-bold text-foreground">Welcome to VanaGrow</h1>
            <p className="text-sm text-muted-foreground mt-1">Real trees. Real impact.</p>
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
                    {/* Emoji avatar — instantly scannable */}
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

                      {/* Social proof — revealed on selection to validate choice */}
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
              {selectedRole
                ? "Continue with Google"
                : "Select an option above to continue"}
              {selectedRole && !isGoogleLoading && (
                <ChevronRight className="w-4 h-4 ml-auto opacity-60" />
              )}
            </Button>

            {/* "What happens next" reassurance */}
            {selectedRole && (
              <p className="text-center text-[11px] text-muted-foreground animate-in fade-in duration-300">
                You'll be signed in as{" "}
                <span className="font-semibold text-foreground">
                  {activeRole?.headline.toLowerCase()}
                </span>
                . Takes 10 seconds.
              </p>
            )}

            {/* Divider */}
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 text-[11px] text-muted-foreground uppercase tracking-wider">
                  New to VanaGrow?
                </span>
              </div>
            </div>

            <Link
              href="/Signup"
              className="flex items-center justify-center gap-2 w-full h-11 rounded-2xl border-2 border-border text-sm font-semibold text-foreground hover:bg-muted/50 transition-colors"
            >
              <Sprout className="w-4 h-4 text-primary" />
              Create a free account
            </Link>
          </div>

          {/* Corporate partnership — quiet footer link, doesn't compete */}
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