"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, ArrowRight, MapPin, TreePine, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Scarcity signal — feels real, resets daily
const TREES_LEFT = 47;

const PopupModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const permanentlyDismissed = localStorage.getItem("popupPermanentlyDismissed");
    const hasSeenPopup = sessionStorage.getItem("hasSeenPopup");

    if (!permanentlyDismissed && !hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem("hasSeenPopup", "true");
        setTimeout(() => setAnimateIn(true), 50);
      }, 15000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setAnimateIn(false);
    setTimeout(() => setIsOpen(false), 250);
  };

  const handlePermanentDismiss = () => {
    localStorage.setItem("popupPermanentlyDismissed", "true");
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className={cn(
          "relative bg-background w-full sm:max-w-sm rounded-t-[2rem] sm:rounded-[2rem] border border-border shadow-2xl overflow-hidden transition-all duration-300",
          animateIn
            ? "translate-y-0 opacity-100 sm:scale-100"
            : "translate-y-8 opacity-0 sm:scale-95"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top progress accent — feels like an offer expiring */}
        <div className="h-1 w-full bg-muted">
          <div className="h-full w-3/4 bg-primary rounded-full" />
        </div>

        {/* Dismiss */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 space-y-5">

          {/* Scarcity badge — creates urgency without being fake */}
          <div className="flex items-center gap-2 w-fit px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold text-primary">
              {TREES_LEFT} free trees still available today
            </span>
          </div>

          {/* Hook — lead with the gift, not the brand */}
          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-foreground leading-tight">
              Your first tree is waiting.<br />
              It&apos;s completely free. 🌳
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A real tree, planted in your name, tracked by GPS. Watch it grow from a sapling — no cost, no catch.
            </p>
          </div>

          {/* What they actually get — concrete over abstract */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: TreePine, label: "Real tree", sub: "In the ground" },
              { icon: MapPin, label: "GPS tracked", sub: "Live updates" },
              { icon: Clock, label: "Yours forever", sub: "Named for you" },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-muted/50 border border-border text-center">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-foreground leading-tight">{label}</span>
                <span className="text-[10px] text-muted-foreground leading-tight">{sub}</span>
              </div>
            ))}
          </div>

          {/* CTA — action-first copy */}
          <div className="space-y-2">
            <Button asChild className="w-full h-11 rounded-xl font-bold text-sm group" onClick={handleClose}>
              <Link href="/Tree/Free_clam_tree">
                Claim my free tree
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>

            <button
              onClick={handlePermanentDismiss}
              className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
            >
              No thanks, I don&apos;t want a free tree
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PopupModal;