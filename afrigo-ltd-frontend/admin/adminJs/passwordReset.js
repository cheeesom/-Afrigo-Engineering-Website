const API_URL = "https://afrigo-backend-4pgm.onrender.com//api/admin";

// FORGOT PASSWORD
const forgotPasswordForm = document.getElementById("forgot-password-form");

if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const button = forgotPasswordForm.querySelector("button[type='submit']");

    try {
      button.disabled = true;
      button.textContent = "Sending...";

      const response = await fetch(`${API_URL}/forgotPassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      alert(data.message);

      if (response.ok && data.success) {
        forgotPasswordForm.reset();
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      alert("Unable to send reset request. Please try again.");
    } finally {
      button.disabled = false;
      button.textContent = "Send Reset Link";
    }
  });
}

// RESET PASSWORD
const resetPasswordForm = document.getElementById("reset-password-form");

if (resetPasswordForm) {
  resetPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPassword = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    const button = resetPasswordForm.querySelector("button[type='submit']");

    // Get token from URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get("token");

    if (!token) {
      alert("Invalid password reset link. Please request another link.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      button.disabled = true;
      button.textContent = "Resetting...";

      const response = await fetch(
        `${API_URL}/resetPassword/${encodeURIComponent(token)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            newPassword,
            confirmPassword,
          }),
        },
      );

      const data = await response.json();

      alert(data.message);

      if (response.ok && data.success) {
        resetPasswordForm.reset();
        window.location.href = "login.html";
      }
    } catch (error) {
      console.error("Reset password error:", error);
      alert("Unable to reset password. Please try again.");
    } finally {
      button.disabled = false;
      button.textContent = "Reset Password";
    }
  });
}
