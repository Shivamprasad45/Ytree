"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Gift,
  Share2,
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  TreePine,
  Heart,
  Target,
  Zap,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import {
  useFree_plants_clam_ReferelMutation,
  useReferelMutation,
} from "../Featuers/TreeOrder/TreeOrderServices";
import MaxWidthWrapper from "./Anothers/MaxWidthWrapper";
import Link from "next/link";

export default function ReferralPage() {
  const { data: session, status } = useSession();
  const [referralUrl, setReferralUrl] = useState("");
  const [referralStats, setReferralStats] = useState({
    totalReferred: 0,
    rewards: 0,
  });
  const [
    Grf,
    {
      data: Refrel,
      isLoading: isRefrelLoading,
      isSuccess: isRefrelSuccess,
      reset,
    },
  ] = useReferelMutation();

  const [
    Free_tree_clam,
    { isLoading: isClaimLoading, isSuccess: isClaimSuccess },
  ] = useFree_plants_clam_ReferelMutation();

  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const claimReward = async () => {
    if (!session?.user?.id) {
      toast({
        title: "Error",
        description: "You must be logged in to claim rewards",
        variant: "destructive",
      });
      return;
    }

    if (referralStats.totalReferred < 10) {
      toast({
        title: "Not enough referrals",
        description: "You need 10 referrals to claim a reward",
        variant: "destructive",
      });
      return;
    }

    try {
      await Free_tree_clam({
        UserId: session.user.id,
        imageUrl: "",
        name: `${session.user.firstName || ""} ${session.user.lastName || ""}`,
        age: Date.now(),
        findtree_id: "",
        Plaintid: "",
        status: 0,
        _id: "",
      });

      reset();
      await Grf();

      toast({
        title: "🎉 Reward Claimed!",
        description: "Your free plant is on its way!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to claim reward. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const fetchReferralData = async () => {
        try {
          setIsLoading(true);
          await Grf();
        } catch (error) {
          console.error("Error fetching referral data:", error);
          toast({
            title: "Error",
            description: "Something went wrong while fetching referral data",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      };

      fetchReferralData();
    }
  }, [session, status, toast, Grf]);

  useEffect(() => {
    if (isRefrelSuccess && Refrel?.success) {
      const baseUrl = window.location.origin;
      setReferralUrl(`${baseUrl}/Signup?referral=${Refrel.referralCode}`);
      setReferralStats({
        totalReferred: Refrel.referredUsers || 0,
        rewards: Refrel.rewards || 0,
      });
    } else if (!isRefrelLoading && Refrel && !Refrel.success) {
      toast({
        title: "Error",
        description: "Failed to load referral data",
        variant: "destructive",
      });
    }
  }, [Refrel, isRefrelSuccess, isRefrelLoading, toast]);

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(referralUrl)
      .then(() => {
        setCopied(true);
        toast({
          title: "✅ Copied!",
          description: "Share this link with friends — they get a free tree too!",
        });
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
        toast({
          title: "Error",
          description: "Failed to copy. Please try again.",
          variant: "destructive",
        });
      });
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "🌳 Plant a free tree with Vanagrow!",
          text: "I just planted a tree for free! You can too — use my link and get your own tree planted. Let's make the planet greener together! 🌱",
          url: referralUrl,
        });
        toast({
          title: "Shared! 🎉",
          description: "Thanks for spreading the green movement!",
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      copyToClipboard();
    }
  };

  const progressPercentage = Math.min(
    (referralStats.totalReferred / 10) * 100,
    100
  );

  const canClaimReward = referralStats.totalReferred >= 10;
  const referralsNeeded = Math.max(10 - referralStats.totalReferred, 0);

  // Milestone markers for the progress
  const milestones = [
    { at: 3, label: "🌱", reward: "Badge" },
    { at: 5, label: "🌿", reward: "Green Star" },
    { at: 10, label: "🌳", reward: "Free Tree!" },
  ];

  // ====== Loading State ======
  if (status === "loading" || (status === "authenticated" && isLoading)) {
    return (
      <MaxWidthWrapper>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center">
            <TreePine className="w-8 h-8 text-green-600 animate-pulse" />
          </div>
          <p className="text-muted-foreground font-medium">
            Loading your referral dashboard...
          </p>
        </div>
      </MaxWidthWrapper>
    );
  }

  // ====== Unauthenticated State ======
  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50/80 via-background to-background dark:from-green-950/20">
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-md space-y-6"
          >
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-2xl flex items-center justify-center shadow-lg shadow-green-100 dark:shadow-green-900/30">
              <Gift className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-black text-foreground">
              Invite Friends,{" "}
              <span className="text-green-600">Get Free Trees</span> 🌳
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Sign in to get your <strong>unique referral link</strong>. For every 10 friends who join, you earn a <strong>free tree</strong> planted in your name!
            </p>
            <Link href="/login">
              <Button
                size="lg"
                className="px-10 h-13 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 font-bold rounded-xl shadow-lg text-base"
              >
                Sign In to Start
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  // ====== Main Authenticated View ======
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/80 via-background to-background dark:from-green-950/20 dark:via-background">
      <MaxWidthWrapper>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="py-8 px-4 max-w-5xl mx-auto"
        >
          {/* ====== Hero Section ====== */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-black px-4 py-2 rounded-full ring-1 ring-green-200 dark:ring-green-800">
                <Gift className="w-4 h-4" />
                Invite 10 Friends = 1 Free Tree 🌳
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Your Friends Deserve{" "}
                <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
                  Free Trees Too
                </span>
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                Share your link → Friends plant free trees → You <strong>earn rewards</strong>.
                <br />
                Together, let&apos;s create a forest. 🌲🌲🌲
              </p>
            </motion.div>
          </div>

          {/* ====== Share Link Card — Primary CTA ====== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-8"
          >
            <Card className="border-0 shadow-2xl ring-1 ring-border/50 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-green-600" />
              <CardContent className="p-6 sm:p-8">
                <div className="text-center mb-5">
                  <h2 className="text-xl font-black text-foreground flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                    Your Referral Link
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Anyone who signs up with this link gets a <strong>free tree</strong>!
                  </p>
                </div>

                {/* Link + Copy */}
                <div className="flex gap-2 mb-5">
                  <div className="relative flex-1">
                    <Input
                      value={referralUrl}
                      readOnly
                      className="pr-10 bg-muted/50 border-2 h-12 rounded-xl font-mono text-sm focus:border-green-500 transition-all"
                    />
                    <AnimatePresence>
                      {copied && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        >
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <Button
                    onClick={copyToClipboard}
                    variant="outline"
                    className="border-2 border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-950/30 h-12 rounded-xl px-4 font-bold transition-all"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>

                {/* Primary Share Button */}
                <Button
                  onClick={shareLink}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 transition-all h-13 rounded-xl text-base font-black shadow-lg shadow-green-200 dark:shadow-green-900/30 hover:scale-[1.02] mb-4"

                >
                  <Share2 className="h-5 w-5 mr-2" />
                  📲 Share with Friends
                </Button>

                {/* Social Share Buttons */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    {
                      icon: MessageCircle,
                      color: "text-[#25D366] hover:bg-[#25D366]/10",
                      label: "WhatsApp",
                      url: `https://wa.me/?text=${encodeURIComponent(
                        `🌳 I just planted a tree for FREE on Vanagrow! You can too — get your own tree planted: ${referralUrl} 🌱`
                      )}`,
                    },
                    {
                      icon: Facebook,
                      color: "text-[#1877F2] hover:bg-[#1877F2]/10",
                      label: "Facebook",
                      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralUrl)}`,
                    },
                    {
                      icon: Twitter,
                      color: "text-[#1DA1F2] hover:bg-[#1DA1F2]/10",
                      label: "Twitter",
                      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent("🌳 I planted a free tree! You can too —")}`,
                    },
                    {
                      icon: Linkedin,
                      color: "text-[#0A66C2] hover:bg-[#0A66C2]/10",
                      label: "LinkedIn",
                      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralUrl)}`,
                    },
                  ].map(({ icon: Icon, color, label, url }) => (
                    <Button
                      key={label}
                      variant="outline"
                      className={`aspect-square rounded-xl border-2 transition-all ${color}`}
                      onClick={() => window.open(url, "_blank")}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="sr-only">Share on {label}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ====== Progress & Rewards Grid ====== */}
          <div className="grid gap-6 md:grid-cols-2 mb-8">
            {/* Progress Tracker — Gamified */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="border-0 shadow-xl ring-1 ring-border/50 overflow-hidden h-full">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-black flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      Your Mission
                    </CardTitle>
                    <span className="text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full">
                      {referralStats.totalReferred}/10 Referred
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  {/* Big number */}
                  <div className="text-center">
                    <div className="text-5xl font-black text-foreground">
                      {referralStats.totalReferred}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      friends have joined your green squad
                    </p>
                  </div>

                  {/* Progress bar with milestones */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Progress
                        value={progressPercentage}
                        className="h-3 bg-green-100 dark:bg-green-900/30 rounded-full"
                      />
                      {/* Milestone markers */}
                      <div className="absolute top-0 left-0 right-0 h-3 flex items-center">
                        {milestones.map((m) => (
                          <div
                            key={m.at}
                            className="absolute flex flex-col items-center"
                            style={{ left: `${(m.at / 10) * 100}%`, transform: "translateX(-50%)" }}
                          >
                            <div className="mt-5 text-center">
                              <span className="text-sm">{m.label}</span>
                              <p className="text-[9px] text-muted-foreground font-medium">{m.at}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground pt-6">
                      <span>Start</span>
                      <span className="font-bold text-green-600">
                        {canClaimReward ? "🎉 Goal reached!" : `${referralsNeeded} more to go`}
                      </span>
                    </div>
                  </div>

                  {/* Encouragement message */}
                  <div className={`rounded-xl p-3 text-center text-sm font-medium ${canClaimReward
                    ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300 border border-green-100 dark:border-green-800/50"
                    : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-800/50"
                    }`}>
                    {canClaimReward
                      ? "🎊 Amazing! You've unlocked your reward!"
                      : referralStats.totalReferred === 0
                        ? "💡 Share your link to start earning — one share can change everything!"
                        : referralStats.totalReferred < 5
                          ? `🔥 Great start! Just ${referralsNeeded} more friends to go!`
                          : `⚡ Almost there! Only ${referralsNeeded} more — you're so close!`}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Reward Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Card className="border-0 shadow-xl ring-1 ring-border/50 overflow-hidden h-full">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20 pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-black flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-amber-600" />
                      Your Reward
                    </CardTitle>
                    <div className="text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full">
                      {referralStats.rewards} Points
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  {/* Reward visual */}
                  <div className="text-center space-y-3">
                    <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center shadow-lg ${canClaimReward
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 shadow-green-200 dark:shadow-green-900/30 animate-pulse"
                      : "bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 shadow-gray-100 dark:shadow-gray-900/30"
                      }`}>
                      <TreePine className={`w-10 h-10 ${canClaimReward ? "text-white" : "text-gray-400 dark:text-gray-500"}`} />
                    </div>
                    <div>
                      <h3 className="font-black text-lg text-foreground">Free Tree 🌳</h3>
                      <p className="text-sm text-muted-foreground">
                        A real tree planted in your name
                      </p>
                    </div>
                  </div>

                  {/* What you unlock */}
                  <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                    {[
                      { emoji: "🌳", text: "Real tree planted by verified NGO" },
                      { emoji: "📸", text: "Photo proof of your tree" },
                      { emoji: "📍", text: "GPS coordinates shared" },
                      { emoji: "📜", text: "Digital certificate in your name" },
                    ].map((item) => (
                      <div key={item.text} className="flex items-center gap-2 text-sm">
                        <span>{item.emoji}</span>
                        <span className={canClaimReward ? "text-foreground" : "text-muted-foreground"}>
                          {item.text}
                        </span>
                        {canClaimReward && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 ml-auto flex-shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Claim CTA */}
                  <Button
                    onClick={claimReward}
                    disabled={!canClaimReward || isClaimLoading}
                    className={`w-full h-13 rounded-xl font-black text-base transition-all ${canClaimReward
                      ? "bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white shadow-lg shadow-green-200 dark:shadow-green-900/30 hover:scale-[1.02]"
                      : "bg-muted text-muted-foreground"
                      }`}
                  >
                    {isClaimLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Claiming...
                      </span>
                    ) : canClaimReward ? (
                      <>
                        <Gift className="mr-2 w-5 h-5" />
                        🎉 Claim Your Free Tree!
                      </>
                    ) : (
                      <>
                        🔒 Refer {referralsNeeded} more to unlock
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* ====== How It Works — Simplified ====== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mb-8"
          >
            <Card className="border-0 shadow-lg ring-1 ring-border/50 overflow-hidden">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-lg font-black text-foreground text-center mb-6 flex items-center justify-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  How It Works — Super Simple
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    {
                      step: "1",
                      icon: "📤",
                      title: "Share Your Link",
                      desc: "Send it via WhatsApp, Instagram, or anywhere!",
                      color: "from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30",
                    },
                    {
                      step: "2",
                      icon: "👥",
                      title: "Friends Join & Plant",
                      desc: "They get a FREE tree too — everybody wins!",
                      color: "from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30",
                    },
                    {
                      step: "3",
                      icon: "🎁",
                      title: "You Earn a Free Tree",
                      desc: "After 10 friends join, claim YOUR bonus tree!",
                      color: "from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30",
                    },
                  ].map(({ step, icon, title, desc, color }) => (
                    <div
                      key={step}
                      className={`bg-gradient-to-br ${color} rounded-2xl p-5 text-center relative group hover:shadow-md transition-all`}
                    >
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 bg-foreground text-background rounded-full flex items-center justify-center text-xs font-black shadow-md">
                        {step}
                      </div>
                      <span className="text-3xl block mt-2 mb-2">{icon}</span>
                      <h3 className="font-bold text-sm text-foreground">{title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ====== Emotional Footer ====== */}
          <div className="text-center space-y-4 pb-8">
            <div className="flex items-center justify-center">
              <div className="flex -space-x-2">
                {["🧑🏽", "👩🏻", "👨🏾", "👩🏼", "🧑🏿"].map((emoji, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/50 border-2 border-background flex items-center justify-center text-sm"
                  >
                    {emoji}
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted-foreground ml-3">
                <strong className="text-foreground">2,400+</strong> people have referred friends
              </span>
            </div>
            <p className="text-xs text-muted-foreground max-w-md mx-auto italic">
              &ldquo;I referred 12 friends and got a Neem tree planted in my village. My parents were so proud!&rdquo;
              <br />
              <span className="not-italic font-semibold">— Priya S., Delhi</span>
            </p>
          </div>
        </motion.div>
      </MaxWidthWrapper>
    </div>
  );
}
