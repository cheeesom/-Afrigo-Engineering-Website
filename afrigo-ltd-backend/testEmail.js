import transporter from "./configuration/email.js";

const testEmailConnection = async () => {
  try {
    const response = await transporter.sendMail({
      to: "afrigoengineeringcompanyltd@gmail.com",
      subject: "AFRIGO Email Test",
      html: `
<h2>Hello!</h2>
<p>AFRIGO Email Service is Now Connected to Brevo.</p>
<p>This is a test email.</p>
`,
      text: "AFRIGO Email Service is Now Connected to Brevo.",
    });

    console.log("Email sent successfully!");
    console.log("Brevo response:", response);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
};

testEmailConnection();
