
(() => {
    "use strict";

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];

    const money = n => new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(n) || 0);

    window.EduvoraUtils = { $, $$, money };

    document.addEventListener("DOMContentLoaded", () => {
        $$("[data-current-year]").forEach(el => {
            el.textContent = new Date().getFullYear();
        });

        $$("[data-confirm]").forEach(button => {
            button.addEventListener("click", event => {
                if (!confirm(button.dataset.confirm || "Lanjutkan?")) {
                    event.preventDefault();
                }
            });
        });

        const otpInputs = $$(".otp-inputs input");

        otpInputs.forEach((input, index) => {
            input.addEventListener("input", () => {
                input.value = input.value.replace(/\D/g, "").slice(0, 1);
                if (input.value && otpInputs[index + 1]) {
                    otpInputs[index + 1].focus();
                }
            });

            input.addEventListener("keydown", event => {
                if (event.key === "Backspace" && !input.value) {
                    otpInputs[index - 1]?.focus();
                }
            });
        });

        const loginForm = $("[data-login-form]");

        if (loginForm) {
            const emailInput = $("#email", loginForm);
            const passwordInput = $("#password", loginForm);
            const passwordField = $("#admin-password-field");
            const loginButton = $("#login-button");
            const description = $("#login-description");

            function updateRole() {
                const role = $('[name="role"]:checked', loginForm)?.value;
                const admin = role === "admin";

                if (passwordField) {
                    passwordField.style.display = admin ? "block" : "none";
                }

                if (passwordInput) {
                    passwordInput.disabled = !admin;
                    passwordInput.required = admin;
                    if (!admin) passwordInput.value = "";
                }

                if (description) {
                    description.textContent = admin
                        ? "Admin masuk menggunakan email dan password."
                        : "Masuk menggunakan kode OTP simulasi.";
                }

                if (loginButton) {
                    loginButton.textContent = admin
                        ? "Masuk Admin"
                        : "Kirim Kode OTP";
                }
            }

            $$('[name="role"]', loginForm).forEach(input => {
                input.addEventListener("change", updateRole);
            });

            updateRole();

            loginForm.addEventListener("submit", async event => {
                event.preventDefault();

                const role = $('[name="role"]:checked', loginForm)?.value;
                const email = emailInput?.value.trim().toLowerCase();

                if (!email || !emailInput.checkValidity()) {
                    alert("Masukkan email yang valid.");
                    emailInput?.focus();
                    return;
                }

                const oldText = loginButton?.textContent;

                if (loginButton) {
                    loginButton.disabled = true;
                    loginButton.textContent = "Memproses...";
                }

                try {
                    if (role === "admin") {
                        await window.EduvoraAuth.loginAdmin(
                            email,
                            passwordInput.value
                        );

                        location.href = "../admin/dashboard.html";
                        return;
                    }

                    if (role === "parent" || role === "teacher") {
                        window.EduvoraAuth.requestOtp(email, role);
                        location.href = "verify-otp.html";
                        return;
                    }

                    throw new Error("Role tidak valid.");
                } catch (error) {
                    alert(error.message || "Login gagal.");
                } finally {
                    if (loginButton) {
                        loginButton.disabled = false;
                        loginButton.textContent = oldText;
                    }
                }
            });
        }

        const verifyForm = $("[data-verify-form]");

        if (verifyForm) {
            const emailLabel = $("#otp-email");
            const email = sessionStorage.getItem("eduvora_pending_email");

            if (!email) {
                alert("Silakan login terlebih dahulu.");
                location.href = "login.html";
                return;
            }

            if (emailLabel) {
                emailLabel.textContent = "Kode demo untuk: " + email;
            }

            verifyForm.addEventListener("submit", async event => {
                event.preventDefault();

                const code = $$(".otp-inputs input", verifyForm)
                    .map(input => input.value)
                    .join("");

                try {
                    await window.EduvoraAuth.verifyOtp(code);

                    const role = sessionStorage.getItem("eduvora_demo_role") ||
                        window.EduvoraAuth.currentUser()?.role;

                    location.href = role === "teacher"
                        ? "../teacher/dashboard.html"
                        : "../parent/dashboard.html";
                } catch (error) {
                    alert(error.message);
                }
            });
        }

        $$("[data-logout]").forEach(button => {
            button.addEventListener("click", async () => {
                try {
                    await window.EduvoraAuth.logout();
                } catch (error) {
                    alert(error.message);
                }
            });
        });
    });
})();
