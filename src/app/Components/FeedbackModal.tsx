"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { submitFeedback } from "../actions/feedback";

const FeedbackModal = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState("");
    const [hover, setHover] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        // Check if user has already submitted feedback
        const feedbackSubmitted = localStorage.getItem("feedbackSubmitted");

        if (!feedbackSubmitted) {
            // 7 minutes = 420,000 ms
            const timer = setTimeout(() => {
                setIsOpen(true);
            }, 420000);

            return () => clearTimeout(timer);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0 || isPending) return;

        setIsPending(true);
        const result = await submitFeedback(rating, feedback);
        setIsPending(false);

        if (result.success) {
            setIsSubmitted(true);
            localStorage.setItem("feedbackSubmitted", "true");

            // Close after a short delay to show success message
            setTimeout(() => {
                setIsOpen(false);
            }, 2000);
        } else {
            alert("Failed to submit feedback. Please try again.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div
                className="bg-white dark:bg-gray-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-green-100 dark:border-gray-800 animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-8 text-center">
                    {!isSubmitted ? (
                        <>
                            <div className="mb-6 inline-flex size-20 items-center justify-center rounded-full bg-green-50 dark:bg-green-900/20 text-4xl animate-bounce">
                                ⭐
                            </div>
                            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
                                Quick Feedback?
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium">
                                We&apos;d love to hear your thoughts on our service so far!
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Star Rating */}
                                <div className="flex justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            onMouseEnter={() => setHover(star)}
                                            onMouseLeave={() => setHover(0)}
                                            className="transition-transform hover:scale-125 focus:outline-none"
                                        >
                                            <Star
                                                className={`w-10 h-10 ${(hover || rating) >= star
                                                    ? "fill-yellow-400 text-yellow-400"
                                                    : "text-gray-300 dark:text-gray-700"
                                                    } transition-colors`}
                                            />
                                        </button>
                                    ))}
                                </div>

                                {/* Text Feedback */}
                                <div className="relative">
                                    <textarea
                                        value={feedback}
                                        onChange={(e) => setFeedback(e.target.value)}
                                        placeholder="Tell us what you think..."
                                        className="w-full min-h-[120px] p-4 rounded-3xl bg-gray-50 dark:bg-gray-800 border-transparent focus:border-green-500 focus:ring-2 focus:ring-green-500/20 text-gray-700 dark:text-gray-200 text-sm font-medium transition-all resize-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={rating === 0 || isPending}
                                    className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-lg shadow-xl shadow-green-600/20 transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                                >
                                    {isPending ? "Submitting..." : "Submit Feedback"}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="py-12 animate-in fade-in zoom-in duration-500">
                            <div className="mb-6 inline-flex size-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-4xl">
                                ✓
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                Thank You!
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 font-medium">
                                Your feedback helps us grow better.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FeedbackModal;
