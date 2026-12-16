
// ==========================================
// EDUVORA - MAIN JAVASCRIPT
// ==========================================


// ==========================================
// 1. HELPER DOM
// ==========================================

const $ = (selector, root = document) =>
    root.querySelector(selector);

const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];


// ==========================================
// 2. FORMAT RUPIAH
// ==========================================

const money = number =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(number) || 0);


// ==========================================
// 3. DOM CONTENT LOADED
// ==========================================

document.addEventListener("DOMContentLoaded", () => {


    // ======================================
    // A. TAHUN OTOMATIS
    // ======================================

    $$("[data-current-year]").forEach(element => {
        element.textContent = new Date().getFullYear();
    });


    // ======================================
    // B. TOMBOL KONFIRMASI
    // ======================================

    $$("[data-confirm]").forEach(button => {

        button.addEventListener("click", event => {

            const message =
                button.dataset.confirm || "Lanjutkan?";

            if (!confirm(message)) {
                event.preventDefault();
            }

        });

    });


    // ======================================
    // C. TOMBOL DEMO
    // ======================================

    $$("[data-demo-action]").forEach(button => {

        button.addEventListener("click", () => {

            const message =
                button.dataset.message ||
                "Fitur ini masih dalam tahap demonstrasi.";

            alert(message);

        });

    });


    // ======================================
    // D. INPUT OTP OTOMATIS
    // ======================================

    const otpInputs = $$(".otp-inputs input");

    otpInputs.forEach((input, index) => {

        input.addEventListener("input", () => {

            input.value = input.value
                .replace(/\D/g, "")
                .slice(0, 1);

            if (input.value && otpInputs[index + 1]) {
                otpInputs[index + 1].focus();
            }

        });


        input.addEventListener("keydown", event => {

            if (
                event.key === "Backspace" &&
                !input.value &&
                otpInputs[index - 1]
            ) {
                otpInputs[index - 1].focus();
            }

        });

    });


    // ======================================
    // E. LOGIN EDUVORA
    // ======================================

    const loginForm = $("[data-login-form]");

    if (loginForm) {

        const roleInputs = $$(
            '[name="role"]',
            loginForm
        );

        const emailInput = $("#email", loginForm);
        const passwordField = $("#admin-password-field");
        const passwordInput = $("#password");
        const loginButton = $("#login-button");
        const loginDescription = $("#login-description");


        // ----------------------------------
        // UPDATE FORM BERDASARKAN ROLE
        // ----------------------------------

        function updateLoginForm() {

            const selectedRole = $(
                '[name="role"]:checked',
                loginForm
            )?.value;

            const isAdmin = selectedRole === "admin";


            // TAMPILKAN / SEMBUNYIKAN PASSWORD

            if (passwordField && passwordInput) {

                passwordField.style.display =
                    isAdmin ? "block" : "none";

                passwordInput.disabled = !isAdmin;
                passwordInput.required = isAdmin;

                if (!isAdmin) {
                    passwordInput.value = "";
                }

            }


            // UBAH DESKRIPSI DAN TOMBOL

            if (loginButton && loginDescription) {

                if (selectedRole === "admin") {

                    loginDescription.textContent =
                        "Admin masuk menggunakan email dan password akun khusus Eduvora.";

                    loginButton.textContent =
                        "Masuk Admin";

                } else if (selectedRole === "teacher") {

                    loginDescription.textContent =
                        "Guru menggunakan kode OTP demo untuk masuk.";

                    loginButton.textContent =
                        "Kirim Kode OTP";

                } else {

                    loginDescription.textContent =
                        "Orang Tua menggunakan kode OTP demo untuk masuk.";

                    loginButton.textContent =
                        "Kirim Kode OTP";

                }

            }

        }


        // EVENT PILIH ROLE

        roleInputs.forEach(input => {
            input.addEventListener("change", updateLoginForm);
        });

        updateLoginForm();


        // ----------------------------------
        // PROSES LOGIN
        // ----------------------------------

        loginForm.addEventListener("submit", async event => {

            event.preventDefault();

            const selectedRole = $(
                '[name="role"]:checked',
                loginForm
            )?.value;

            const email = emailInput?.value.trim().toLowerCase();
            const password = passwordInput?.value;

            // VALIDASI EMAIL

            if (!email || !emailInput.checkValidity()) {

                alert("Masukkan alamat email yang valid.");

                emailInput?.focus();

                return;

            }


            const originalButtonText = loginButton.textContent;

            loginButton.disabled = true;
            loginButton.textContent = "Memproses...";


            try {

                // ==============================
                // LOGIN ADMIN
                // ==============================

                if (selectedRole === "admin") {

                    if (!password) {

                        alert("Masukkan password Admin.");

                        passwordInput?.focus();

                        return;

                    }

                    // Periksa Supabase Client

                    if (typeof supabaseClient === "undefined") {

                        throw new Error(
                            "Supabase belum berhasil dimuat. Periksa konfigurasi."
                        );

                    }


                    // Login menggunakan email dan password

                    const { data, error } =
                        await supabaseClient.auth.signInWithPassword({
                            email,
                            password
                        });

                    if (error) {
                        throw error;
                    }


                    // Periksa role pada tabel profiles

                    const {
                        data: profile,
                        error: profileError
                    } = await supabaseClient
                        .from("profiles")
                        .select("id, full_name, role")
                        .eq("id", data.user.id)
                        .maybeSingle();


                    if (profileError) {

                        await supabaseClient.auth.signOut();

                        throw profileError;

                    }


                    // Pastikan akun benar-benar Admin

                    if (!profile || profile.role !== "admin") {

                        await supabaseClient.auth.signOut();

                        alert(
                            "Akses ditolak. Akun ini bukan akun Admin Eduvora."
                        );

                        return;

                    }


                    alert("Login Admin berhasil!");

                    window.location.href =
                        "../admin/dashboard.html";

                    return;

                }


                // ==============================
                // LOGIN ORANG TUA / GURU
                // OTP SIMULASI
                // ==============================

                if (
                    selectedRole === "parent" ||
                    selectedRole === "teacher"
                ) {

                    // Simpan role dan email sementara

                    sessionStorage.setItem(
                        "eduvora_pending_role",
                        selectedRole
                    );

                    sessionStorage.setItem(
                        "eduvora_pending_email",
                        email
                    );


                    // Pindah ke halaman verifikasi OTP

                    window.location.href =
                        "verify-otp.html";

                    return;

                }


                alert("Jenis akun tidak valid.");

            } catch (error) {

                console.error("Login error:", error);

                alert(
                    error.message ||
                    "Terjadi kesalahan saat login."
                );

            } finally {

                loginButton.disabled = false;

                loginButton.textContent =
                    originalButtonText;

            }

        });

    }


    // ======================================
    // F. VERIFIKASI OTP SIMULASI
    // ======================================

    const verifyForm = $("[data-verify-form]");

    if (verifyForm) {

        const verifyInputs = $$(".otp-inputs input");

        const email = sessionStorage.getItem(
            "eduvora_pending_email"
        );

        const role = sessionStorage.getItem(
            "eduvora_pending_role"
        );

        const emailLabel = $("#otp-email");


        // ----------------------------------
        // PERIKSA DATA LOGIN
        // ----------------------------------

        if (
            !email ||
            !role ||
            !["parent", "teacher"].includes(role)
        ) {

            alert("Silakan login terlebih dahulu.");

            window.location.href = "login.html";

            return;

        }


        // ----------------------------------
        // TAMPILKAN EMAIL
        // ----------------------------------

        if (emailLabel) {

            emailLabel.textContent =
                "Kode demo untuk: " + email;

        }


        // ----------------------------------
        // VERIFIKASI KODE OTP
        // ----------------------------------

        verifyForm.addEventListener("submit", event => {

            event.preventDefault();

            const enteredOTP = verifyInputs
                .map(input => input.value)
                .join("");


            if (enteredOTP.length !== 6) {

                alert("Masukkan enam digit kode OTP.");

                return;

            }


            // KODE OTP DEMO

            const DEMO_OTP = "123456";


            if (enteredOTP !== DEMO_OTP) {

                alert(
                    "Kode OTP salah. Gunakan kode 123456."
                );

                verifyInputs.forEach(input => {
                    input.value = "";
                });

                verifyInputs[0]?.focus();

                return;

            }


            // ----------------------------------
            // SIMPAN SESI DEMO
            // ----------------------------------

            sessionStorage.setItem(
                "eduvora_demo_logged_in",
                "true"
            );

            sessionStorage.setItem(
                "eduvora_demo_role",
                role
            );

            sessionStorage.setItem(
                "eduvora_demo_email",
                email
            );


            alert(
                "Verifikasi berhasil! Selamat datang di Eduvora."
            );


            // ----------------------------------
            // ARAHKAN SESUAI ROLE
            // ----------------------------------

            if (role === "parent") {

                window.location.href =
                    "../parent/dashboard.html";

            } else if (role === "teacher") {

                window.location.href =
                    "../teacher/dashboard.html";

            }

        });


        // ----------------------------------
        // TOMBOL KIRIM ULANG OTP DEMO
        // ----------------------------------

        const resendButton = $("#resend-demo-otp");

        if (resendButton) {

            resendButton.addEventListener("click", () => {

                alert(
                    "Kode OTP demo kamu adalah 123456."
                );

            });

        }

    }


    // ======================================
    // G. FORM PERMINTAAN LES
    // ======================================

    const requestForm = $("[data-request-form]");

    if (requestForm) {

        requestForm.addEventListener("submit", event => {

            event.preventDefault();

            const formData = new FormData(requestForm);

            const data = Object.fromEntries(
                formData.entries()
            );

            const requestData = {

                ...data,

                createdAt: new Date().toISOString(),

                status: "Menunggu konfirmasi tim Eduvora"

            };


            localStorage.setItem(
                "eduvora_demo_request",
                JSON.stringify(requestData)
            );


            window.location.href =
                "request-success.html";

        });

    }


    // ======================================
    // H. FORM PENCARIAN GURU
    // ======================================

    const searchForm = $("[data-search-form]");

    if (searchForm) {

        searchForm.addEventListener("submit", event => {

            event.preventDefault();

            const formData = new FormData(searchForm);

            const params = new URLSearchParams(formData);

            window.location.href =
                "search.html?" + params.toString();

        });

    }


    // ======================================
    // I. RESET PENCARIAN
    // ======================================

    const resetButton = $("[data-reset]");

    if (resetButton && searchForm) {

        resetButton.addEventListener("click", () => {

            searchForm.reset();

        });

    }

});
