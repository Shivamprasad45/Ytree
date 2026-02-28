"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function AnimatedThemeToggler({ className }: { className?: string }) {
    const { theme, setTheme, systemTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <button
                className={cn(
                    "relative flex items-center justify-center p-2 rounded-full w-10 h-10 bg-card border border-border/50 shadow-sm",
                    className
                )}
                disabled
            >
                <div className="w-5 h-5 opacity-0" />
            </button>
        );
    }

    const currentTheme = theme === "system" ? systemTheme : theme;
    const isDark = currentTheme === "dark";

    return (
        <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={cn(
                "relative flex items-center justify-center p-2 rounded-full w-10 h-10 bg-card border border-border/50 shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 overflow-hidden",
                className
            )}
            aria-label="Toggle dark mode"
        >
            <AnimatePresence mode="wait" initial={false}>
                {!isDark ? (
                    <motion.div
                        key="sun"
                        initial={{ y: 20, opacity: 0, rotate: -90 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        exit={{ y: -20, opacity: 0, rotate: 90 }}
                        transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 20 }}
                        className="absolute"
                    >
                        <Sun className="w-5 h-5 text-orange-500" />
                    </motion.div>
                ) : (
                    <motion.div
                        key="moon"
                        initial={{ y: 20, opacity: 0, rotate: -90 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        exit={{ y: -20, opacity: 0, rotate: 90 }}
                        transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 20 }}
                        className="absolute"
                    >
                        <Moon className="w-5 h-5 text-indigo-400" />
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
}
