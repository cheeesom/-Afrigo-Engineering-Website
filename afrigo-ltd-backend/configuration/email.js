import dotenv from "dotenv";

dotenv.config();

const sendMail = async ({ to, subject, html, text }) => {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: process.env.SENDER_NAME,
          email: process.env.SENDER_EMAIL,
        },
        to: Array.isArray(to) ? to : [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Email sending failed");
    }

    return data;
  } catch (error) {
    console.error("Brevo Email Error:", error.message);
    throw error;
  }
};

const transporter = { sendMail };

export default transporter;
