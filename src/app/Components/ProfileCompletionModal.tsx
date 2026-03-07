"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useGetProfileQuery } from "../Featuers/Profile/ProfileAPIS";
import { X, ArrowRight, TreePine, ShieldCheck, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// What the user UNLOCKS — not what they're missing
const BENEFITS = [
    {
        icon: TreePine,
        title: "Claim your free tree",
        desc: "Verified profiles get priority access to free tree drops.",
    },
    {
        icon: Users,
        title: "Get discovered by NGOs",
        desc: "NGOs and corporates search for active, complete profiles first.",
    },
    {
        icon: ShieldCheck,
        title: "Build trusted reputation",
        desc: "A verified profile earns you a trust badge in the community.",
    },
];

const ProfileCompletionModal = () => {
    const { status } = useSession();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [animateBar, setAnimateBar] = useState(false);

    const { data: serverData, isLoading } = useGetProfileQuery(undefined, {
        skip: status !== "authenticated",
    });

    useEffect(() => {
        if (serverData && status === "authenticated") {
            const hasSeenRecently = sessionStorage.getItem("profileCompletionPopupSeen");
            if (hasSeenRecently) return;
            const percentage = calculateCompletion(serverData);
            if (percentage < 100) {
                const timer = setTimeout(() => {
                    setIsOpen(true);
                    // Animate bar after modal opens
                    setTimeout(() => setAnimateBar(true), 300);
                }, 10000);
                return () => clearTimeout(timer);
            }
        }
    }, [serverData, status]);

    const calculateCompletion = (data: any) => {
        if (!data) return 0;
        let totalPoints = 0;
        let earnedPoints = 0;
        const user = data.user || {};
        const profile = data.profile || {};

        const basicFields = [
            { val: user.firstName, weight: 10 },
            { val: user.lastName, weight: 10 },
            { val: user.email, weight: 10 },
            { val: user.image, weight: 10 },
        ];
        basicFields.forEach((f) => {
            totalPoints += f.weight;
            if (f.val) earnedPoints += f.weight;
        });

        const profileFields = [
            { val: profile.bio, weight: 10 },
            { val: profile.phoneNumber, weight: 10 },
            { val: profile.address?.city, weight: 10 },
        ];
        profileFields.forEach((f) => {
            totalPoints += f.weight;
            if (f.val) earnedPoints += f.weight;
        });

        const socialFields = profile.socialLinks ? Object.values(profile.socialLinks) : [];
        totalPoints += 10;
        if (socialFields.some((val) => val)) earnedPoints += 10;

        const role = user.role || "USER";
        const roleData = profile.roleSpecificData || {};
        if (role === "NGO") {
            [
                { val: roleData.ngoName, weight: 5 },
                { val: roleData.registrationNumber, weight: 5 },
                { val: roleData.missionStatement, weight: 5 },
                { val: roleData.areasOfOperation?.length > 0, weight: 5 },
            ].forEach((f) => {
                totalPoints += f.weight;
                if (f.val) earnedPoints += f.weight;
            });
        } else if (role === "CORPORATE") {
            [
                { val: roleData.companyName, weight: 5 },
                { val: roleData.industry, weight: 5 },
                { val: roleData.csrFocus, weight: 5 },
                { val: roleData.sustainabilityGoals, weight: 5 },
            ].forEach((f) => {
                totalPoints += f.weight;
                if (f.val) earnedPoints += f.weight;
            });
        }

        return Math.round((earnedPoints / totalPoints) * 100);
    };

    const handleDismiss = () => {
        setIsOpen(false);
        sessionStorage.setItem("profileCompletionPopupSeen", "true");
    };

    const handleComplete = () => {
        handleDismiss();
        router.push("/profile");
    };

    if (!isOpen || isLoading) return null;

    const percentage = calculateCompletion(serverData);
    const remaining = 100 - percentage;

    // Urgency label based on how far they are
    const urgencyLabel =
        percentage >= 70
            ? "You're almost there!"
            : percentage >= 40
                ? "Halfway — don't stop now"
                : "Quick wins available";

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300"
            onClick={handleDismiss}
        >
            <div
                className="bg-background w-full sm:max-w-md rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl border border-border overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Top accent bar — progress represented visually at the very top */}
                <div className="h-1.5 w-full bg-muted relative overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: animateBar ? `${percentage}%` : "0%" }}
                    />
                </div>

                <div className="p-6 sm:p-8 space-y-5">

                    {/* Dismiss */}
                    <button
                        onClick={handleDismiss}
                        className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    {/* Header — lead with loss aversion, not chore */}
                    <div className="space-y-1 pr-6">
                        <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
                            <Zap className="w-3.5 h-3.5" />
                            {urgencyLabel}
                        </div>
                        <h2 className="text-xl font-black text-foreground leading-tight">
                            You&apos;re leaving benefits<br className="hidden sm:block" /> on the table
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Only <span className="font-bold text-foreground">{remaining}% left</span> to unlock
                            everything VanaGrow has for you.
                        </p>
                    </div>

                    {/* Progress — with a concrete number, not just a bar */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-muted-foreground font-medium">Profile strength</span>
                            <span className="font-black text-foreground">{percentage}%</span>
                        </div>
                        <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                                style={{ width: animateBar ? `${percentage}%` : "0%" }}
                            />
                        </div>
                    </div>

                    {/* What they unlock — benefit framing, not task list */}
                    <div className="space-y-2.5">
                        {BENEFITS.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Icon className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-foreground">{title}</div>
                                    <div className="text-xs text-muted-foreground leading-relaxed">{desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <Button
                            onClick={handleDismiss}
                            variant="ghost"
                            className="sm:w-auto text-muted-foreground text-sm font-semibold hover:text-foreground"
                        >
                            Remind me later
                        </Button>
                        <Button
                            onClick={handleComplete}
                            className="flex-1 h-11 rounded-xl font-bold text-sm group"
                        >
                            Complete my profile
                            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProfileCompletionModal;