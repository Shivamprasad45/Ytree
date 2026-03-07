"use server";

import { sendTelegramAlert } from "../../Utils/telegram";

export async function submitFeedback(rating: number, feedback: string) {
    try {
        // Validation
        if (rating < 1 || rating > 5) {
            return { success: false, error: "Invalid rating" };
        }

        // Format message for Telegram
        const message = `
🌟 <b>New Feedback Received</b> 🌟
---------------------------
<b>Rating:</b> ${rating} / 5
<b>Feedback:</b> ${feedback || "No comments provided"}
---------------------------
`;

        await sendTelegramAlert(message);

        return { success: true };
    } catch (error) {
        console.error("Error submitting feedback:", error);
        return { success: false, error: "Failed to submit feedback" };
    }
}
