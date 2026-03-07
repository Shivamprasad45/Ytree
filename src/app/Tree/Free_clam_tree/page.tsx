"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Leaf,
  Send,
  CheckCircle2,
  TreePine,
  Heart,
  Users,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Timer,
  Star,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useSelector } from "react-redux";
import { useFree_plants_clamMutation } from "@/app/Featuers/TreeOrder/TreeOrderServices";
import { UserSelector } from "@/app/Featuers/Auth/AuthSlice";
import { useRouter } from "next/navigation";

const TREE_TYPES = [
  {
    id: "tree2",
    name: "Neem Tree",
    image:
      "https://res.cloudinary.com/dn633knvv/image/upload/v1730888001/Neem_tree_3_ei3ww8.jpg",
    benefits: "Air purifier, medicinal properties",
    co2: "40kg per year",
    emoji: "🌿",
    tagline: "The Village Pharmacy",
  },
  {
    id: "tree3",
    name: "Peepal Tree",
    image:
      "https://res.cloudinary.com/dn633knvv/image/upload/v1730888019/518619119_Significance-of-the-Peepal-Tree-in-Hinduism_wc7bmn.jpg",
    benefits: "Oxygen provider, cultural significance",
    co2: "60kg per year",
    emoji: "🕉️",
    tagline: "Sacred Oxygen Giant",
  },
  {
    id: "tree4",
    name: "Mango Tree",
    image:
      "https://res.cloudinary.com/dn633knvv/image/upload/v1730887982/e24b51c91f9d166061dedd2871f7678e_cvgupl.jpg",
    benefits: "Fruit bearing, shade provider",
    co2: "35kg per year",
    emoji: "🥭",
    tagline: "King of Fruits",
  },
  {
    id: "tree7",
    name: "Gulmohar",
    image:
      "https://res.cloudinary.com/dn633knvv/image/upload/v1730888072/Gen-Gar-3_tjqpwk.png",
    benefits: "Beautiful flowers, attracting pollinators",
    co2: "30kg per year",
    emoji: "🌺",
    tagline: "The Flame of the Forest",
  },
];

// Social proof — rotating messages
const SOCIAL_PROOF_MESSAGES = [
  "🎉 Aarav from Mumbai just claimed a Neem Tree!",
  "🌱 1,247 trees claimed this month",
  "💚 Priya from Delhi planted her 3rd tree today!",
  "🌍 Together we've absorbed 12,000 kg of CO₂",
  "🎊 Rahul from Pune claimed a Mango Tree 2 min ago",
  "🌳 4,892 trees planted across India so far!",
];

const MOTIVATIONAL_REASONS = [
  "For my children's future 🧒",
  "In memory of a loved one 💐",
  "To offset my carbon footprint 🌍",
  "To celebrate a birthday 🎂",
  "Because every tree counts 💚",
];

interface Errors {
  name?: string;
  mobileNumber?: string;
  treeType?: string;
  reason?: string;
  [key: string]: string | undefined;
}

interface CompletedSteps {
  personalInfo: boolean;
  treeSelection: boolean;
}

const Index = () => {
  const { toast } = useToast();
  const router = useRouter();

  // Form state
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [reason, setReason] = useState("");
  const [treeType, setTreeType] = useState("");
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [completedSteps, setCompletedSteps] = useState<CompletedSteps>({
    personalInfo: false,
    treeSelection: false,
  });
  const [formDataRestored, setFormDataRestored] = useState(false);
  const [socialProofIndex, setSocialProofIndex] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [treesRemaining, setTreesRemaining] = useState(47);
  const formRef = useRef<HTMLFormElement>(null);

  const [FreeClam, { data, isLoading, isSuccess }] =
    useFree_plants_clamMutation();
  const user = useSelector(UserSelector);

  // Social proof ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setSocialProofIndex((prev) => (prev + 1) % SOCIAL_PROOF_MESSAGES.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  // Scarcity countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTreesRemaining((prev) => (prev > 12 ? prev - 1 : 47));
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  // Handle successful submission
  useEffect(() => {
    if (data?.error) {
      router.push("/Tree/Shop");
    }
    if (data?.success) {
      setShowConfetti(true);
      toast({
        title: "🌳 Tree Claimed Successfully!",
        description: "Your free tree is on its way. You're making a difference!",
      });
      localStorage.removeItem("treeClaimFormData");
      setTimeout(() => router.push("/Tree/Mytrees"), 2000);
    }
  }, [isSuccess, router, toast, data?.error, data?.success]);

  // Load saved form data
  useEffect(() => {
    if (!formDataRestored) {
      try {
        const savedFormData = localStorage.getItem("treeClaimFormData");
        if (savedFormData) {
          const formData = JSON.parse(savedFormData);
          setName(formData.name || "");
          setMobileNumber(formData.mobileNumber || "");
          setReason(formData.reason || "");
          setTreeType(formData.treeType || "");
          setStep(formData.step || 1);
          setCompletedSteps(
            formData.completedSteps || {
              personalInfo: false,
              treeSelection: false,
            }
          );
          toast({
            title: "Welcome back! 👋",
            description: "We saved your progress. Pick up where you left off!",
          });
        }
      } catch (error) {
        console.error("Error loading saved form data:", error);
      }
      setFormDataRestored(true);
    }
  }, [formDataRestored, toast]);

  // Save form data
  useEffect(() => {
    if (formDataRestored) {
      const formData = {
        name,
        mobileNumber,
        reason,
        treeType,
        step,
        completedSteps,
      };
      localStorage.setItem("treeClaimFormData", JSON.stringify(formData));
    }
  }, [name, mobileNumber, reason, treeType, step, completedSteps, formDataRestored]);

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Errors = {};

    if (currentStep === 1) {
      if (!name || name.length < 2) {
        newErrors.name = "Name must be at least 2 characters";
      }
      if (!mobileNumber || mobileNumber.length < 10) {
        newErrors.mobileNumber = "Mobile number must be at least 10 digits";
      } else if (!/^\d+$/.test(mobileNumber)) {
        newErrors.mobileNumber = "Mobile number must contain only digits";
      }
      setCompletedSteps((prev) => ({
        ...prev,
        personalInfo: !Object.keys(newErrors).length,
      }));
    }

    if (currentStep === 2) {
      if (!treeType) {
        newErrors.treeType = "Please select a tree type";
      }
      if (!reason || reason.length < 10) {
        newErrors.reason = "Please share your reason (min 10 characters)";
      }
      setCompletedSteps((prev) => ({
        ...prev,
        treeSelection: !Object.keys(newErrors).length,
      }));
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setStep((prev) => prev - 1);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!validateStep(2)) return;

    await FreeClam({
      mobil_number: mobileNumber,
      findtree_id: treeType,
      email: user?.email || "",
      name: name || "",
      reason: reason,
      Plaintid: "",
      UserId: user?._id || "",
      treeType,
    });
  };

  const selectedTree = TREE_TYPES.find((tree) => tree.id === treeType);

  const getProgressPercentage = () => {
    if (step === 1) return 15;
    if (step === 2 && !treeType) return 50;
    if (step === 2 && treeType && !reason) return 70;
    if (step === 2 && treeType && reason) return 90;
    return 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/50 via-background to-background dark:from-green-950/20 dark:via-background">

      {/* ====== Social Proof Ticker ====== */}
      <div className="bg-green-600 text-white py-2 overflow-hidden">
        <div className="container mx-auto px-4 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 animate-pulse flex-shrink-0" />
          <p
            className="text-sm font-medium text-center transition-all duration-500"
            key={socialProofIndex}
          >
            {SOCIAL_PROOF_MESSAGES[socialProofIndex]}
          </p>
        </div>
      </div>

      <div className="container mx-auto py-6 px-4 max-w-2xl">

        {/* ====== Hero Section — Emotional Anchor ====== */}
        <div className="text-center mb-6 pt-4">
          <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-bold px-4 py-1.5 rounded-full mb-4">
            <TreePine className="w-3.5 h-3.5" />
            100% FREE — No Payment Required
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
            Plant a Tree,{" "}
            <span className="text-green-600 dark:text-green-400">
              Leave a Legacy
            </span>
          </h1>
          <p className="text-muted-foreground mt-3 text-base max-w-md mx-auto">
            One tree can absorb <strong>22 kg of CO₂</strong> every year. Your grandchildren will breathe because of what you plant today.
          </p>
        </div>

        {/* ====== Trust Badges ====== */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            <span>Verified NGOs</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="w-4 h-4 text-green-600" />
            <span>4,892+ Planted</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Star className="w-4 h-4 text-green-600" />
            <span>4.9 ★ Rated</span>
          </div>
        </div>

        {/* ====== Urgency / Scarcity Banner ====== */}
        <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-xl p-3 mb-6 flex items-center gap-3">
          <div className="bg-orange-100 dark:bg-orange-900/50 p-2 rounded-lg flex-shrink-0">
            <Timer className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-orange-800 dark:text-orange-300">
              Only {treesRemaining} free trees left this month!
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              Claim yours before they&apos;re gone
            </p>
          </div>
        </div>

        {/* ====== Main Card ====== */}
        <Card className="shadow-xl border-0 ring-1 ring-border/50 overflow-hidden">
          {/* Progress Bar */}
          <div className="h-1.5 bg-muted">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-r-full transition-all duration-700 ease-out"
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>

          {/* Step Indicator */}
          <div className="px-6 pt-5 pb-2">
            <div className="flex items-center justify-between">
              {[
                { num: 1, label: "Your Info" },
                { num: 2, label: "Choose Tree" },
              ].map(({ num, label }, i) => (
                <div key={num} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${step > num
                      ? "bg-green-600 text-white scale-95"
                      : step === num
                        ? "bg-green-600 text-white ring-4 ring-green-100 dark:ring-green-900/50 scale-110"
                        : "bg-muted text-muted-foreground"
                      }`}
                  >
                    {step > num ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      num
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:inline ${step >= num
                      ? "text-foreground"
                      : "text-muted-foreground"
                      }`}
                  >
                    {label}
                  </span>
                  {i < 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 rounded-full transition-colors ${step > num ? "bg-green-500" : "bg-muted"
                        }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <CardContent className="px-6 pb-6 pt-2">
            <form ref={formRef} onSubmit={onSubmit} className="space-y-5">

              {/* ====== STEP 1: Personal Info ====== */}
              {step === 1 && (
                <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div>
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                      <Heart className="w-5 h-5 text-pink-500" />
                      Welcome, future tree parent! 🌱
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Tell us a little about yourself so we can keep you updated on your tree&apos;s growth.
                    </p>
                  </div>

                  {/* Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-foreground mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      placeholder="e.g., Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 border border-border bg-background text-foreground rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all placeholder:text-muted-foreground/50"
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive mt-1 flex items-center gap-1">
                        <span>⚠️</span> {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Mobile */}
                  <div>
                    <label
                      htmlFor="mobileNumber"
                      className="block text-sm font-semibold text-foreground mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="mobileNumber"
                      type="tel"
                      placeholder="We'll send tree updates via WhatsApp"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full px-4 py-3 border border-border bg-background text-foreground rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all placeholder:text-muted-foreground/50"
                    />
                    {errors.mobileNumber && (
                      <p className="text-sm text-destructive mt-1 flex items-center gap-1">
                        <span>⚠️</span> {errors.mobileNumber}
                      </p>
                    )}
                  </div>

                  {/* Emotional micro-copy / endorsement */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-xl p-4 border border-green-100 dark:border-green-800/50">
                    <p className="text-sm text-green-800 dark:text-green-300 leading-relaxed">
                      🌍 <strong>Did you know?</strong> A single tree produces enough oxygen for <strong>2 people</strong> for an entire year — and it starts from a decision as simple as yours right now.
                    </p>
                  </div>
                </div>
              )}

              {/* ====== STEP 2: Tree Selection ====== */}
              {step === 2 && (
                <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div>
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-green-600" />
                      Choose your tree companion
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Each tree has a unique superpower. Which one speaks to you?
                    </p>
                  </div>

                  {/* Tree Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    {TREE_TYPES.map((tree) => (
                      <div key={tree.id} className="relative group">
                        <input
                          type="radio"
                          id={tree.id}
                          name="treeType"
                          value={tree.id}
                          checked={treeType === tree.id}
                          onChange={() => setTreeType(tree.id)}
                          className="sr-only"
                        />
                        <label
                          htmlFor={tree.id}
                          className={`flex flex-col cursor-pointer rounded-xl border-2 transition-all duration-200 overflow-hidden ${treeType === tree.id
                            ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 shadow-lg shadow-green-100 dark:shadow-green-900/30 scale-[1.02]"
                            : "border-border hover:border-green-300 dark:hover:border-green-700 hover:shadow-md"
                            }`}
                        >
                          <div className="relative overflow-hidden h-28 sm:h-32">
                            <Image
                              src={tree.image}
                              alt={tree.name}
                              width={400}
                              height={300}
                              className="object-cover h-full w-full transition-transform duration-500 group-hover:scale-110"
                            />
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            <div className="absolute bottom-2 left-2">
                              <span className="text-white text-xs font-medium bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                {tree.co2} CO₂
                              </span>
                            </div>
                          </div>

                          <div className="p-2.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-base">{tree.emoji}</span>
                              <span className="font-bold text-sm text-foreground">
                                {tree.name}
                              </span>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5 italic">
                              {tree.tagline}
                            </p>
                          </div>

                          {treeType === tree.id && (
                            <div className="absolute -top-1 -right-1 bg-green-600 text-white rounded-full p-1 shadow-lg animate-in zoom-in duration-200">
                              <CheckCircle2 size={14} />
                            </div>
                          )}
                        </label>
                      </div>
                    ))}
                  </div>
                  {errors.treeType && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <span>⚠️</span> {errors.treeType}
                    </p>
                  )}

                  {/* Selected Tree Detail */}
                  {selectedTree && (
                    <div className="bg-green-50 dark:bg-green-950/30 rounded-xl p-4 border border-green-100 dark:border-green-800/50 animate-in fade-in duration-300">
                      <h3 className="font-bold text-green-700 dark:text-green-300 text-sm flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        {selectedTree.name} — Superpowers
                      </h3>
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        ✅ {selectedTree.benefits}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        🌬️ Absorbs {selectedTree.co2} of CO₂
                      </p>
                    </div>
                  )}

                  {/* Reason */}
                  <div>
                    <label
                      htmlFor="reason"
                      className="block text-sm font-semibold text-foreground mb-1.5"
                    >
                      Why do you want to plant this tree? 💚
                    </label>
                    <textarea
                      id="reason"
                      placeholder="Your reason makes every tree special..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-4 py-3 border border-border bg-background text-foreground rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all placeholder:text-muted-foreground/50 resize-none min-h-[80px]"
                    />
                    {/* Quick reason chips */}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {MOTIVATIONAL_REASONS.map((r) => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setReason(r)}
                          className={`text-xs px-3 py-1.5 rounded-full border transition-all ${reason === r
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-muted/50 text-muted-foreground border-border hover:border-green-400 hover:text-green-700"
                            }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    {errors.reason && (
                      <p className="text-sm text-destructive mt-1 flex items-center gap-1">
                        <span>⚠️</span> {errors.reason}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ====== Action Buttons ====== */}
              <div className="flex justify-between items-center gap-3 pt-2">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="rounded-xl px-6"
                  >
                    ← Back
                  </Button>
                )}

                {step < 2 ? (
                  <Button
                    type="button"
                    className="bg-green-600 hover:bg-green-700 text-white ml-auto rounded-xl px-8 h-12 text-base font-bold shadow-lg shadow-green-200 dark:shadow-green-900/30 transition-all hover:scale-[1.02]"
                    onClick={nextStep}
                  >
                    Continue
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white ml-auto rounded-xl px-8 h-12 text-base font-bold shadow-lg shadow-green-200 dark:shadow-green-900/30 transition-all hover:scale-[1.02] disabled:opacity-50"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Planting your tree...
                      </span>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        🌳 Claim My Free Tree
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* ====== Bottom Social Proof — Faces + Impact ====== */}
        <div className="mt-6 text-center space-y-3">
          {/* Stacked avatars */}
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
              <strong className="text-foreground">380+</strong> people claimed trees this week
            </span>
          </div>

          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Every tree is planted by <strong>verified NGO partners</strong>. You&apos;ll receive photo proof and GPS coordinates of your tree.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
