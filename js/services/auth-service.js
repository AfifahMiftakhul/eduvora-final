
/* ==========================================
   EDUVORA - AUTH SERVICE
   Admin: Email & Password
   Parent/Teacher: Demo OTP + Anonymous Auth
========================================== */

(() => {
    "use strict";

    const DEMO_OTP = "123456";
    const SESSION_KEY = "eduvora_user_session";

    const routes = {
        admin: "../admin/dashboard.html",
        parent: "../parent/dashboard.html",
        teacher: "../teacher/dashboard.html"
    };

    function db() {
        if (!window.supabaseClient) {
            throw new Error("Supabase belum terhubung.");
        }
        return window.supabaseClient;
    }

    function saveSession(session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function getSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY));
        } catch {
            return null;
        }
    }

    async function loginAdmin(email, password) {
        const { data, error } = await db().auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password
        });

        if (error) throw error;

        const { data: profile, error: profileError } = await db()
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!profile || profile.role !== "admin") {
            await db().auth.signOut();
            throw new Error("Akun bukan Admin.");
        }

        const session = {
            id: data.user.id,
            email: data.user.email,
            name: profile.full_name,
            role: "admin",
            mode: "supabase"
        };

        saveSession(session);
        return session;
    }

    function requestOtp(email, role) {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("Email tidak valid.");
        }

        if (!["parent", "teacher"].includes(role)) {
            throw new Error("Role tidak valid.");
        }

        sessionStorage.setItem("eduvora_pending_email", email.trim().toLowerCase());
        sessionStorage.setItem("eduvora_pending_role", role);

        return { success: true, demoCode: DEMO_OTP };
    }

    async function verifyOtp(code, fullName = "") {
        if (String(code).trim() !== DEMO_OTP) {
            throw new Error("Kode OTP salah. Gunakan 123456.");
        }

        const email = sessionStorage.getItem("eduvora_pending_email");
        const role = sessionStorage.getItem("eduvora_pending_role");

        if (!email || !role) {
            throw new Error("Sesi login tidak ditemukan.");
        }

        // Buat sesi Supabase sungguhan tanpa email OTP.
        const { data, error } = await db().auth.signInAnonymously();

        if (error) {
            throw new Error(
                "Login demo gagal. Pastikan Anonymous Sign-Ins diaktifkan: " +
                error.message
            );
        }

        const user = data.user;

        const name = fullName.trim() ||
            email.split("@")[0];

        // Simpan profil menggunakan UUID dari Supabase Auth.
        const { data: profile, error: profileError } = await db()
            .from("profiles")
            .upsert({
                id: user.id,
                full_name: name,
                role: role
            }, {
                onConflict: "id"
            })
            .select()
            .single();

        if (profileError) {
            await db().auth.signOut();
            throw profileError;
        }

        // Guru mendapatkan profil guru awal.
        if (role === "teacher") {
            const { error: teacherError } = await db()
                .from("teacher_profiles")
                .upsert({
                    id: user.id,
                    fee: 0,
                    verified: false
                }, {
                    onConflict: "id"
                });

            if (teacherError) {
                await db().auth.signOut();
                throw teacherError;
            }
        }

        const session = {
            id: user.id,
            email,
            name: profile.full_name,
            role,
            mode: "anonymous-auth"
        };

        saveSession(session);

        sessionStorage.removeItem("eduvora_pending_email");
        sessionStorage.removeItem("eduvora_pending_role");

        return session;
    }

    async function logout() {
        const { error } = await db().auth.signOut();
        if (error) throw error;

        sessionStorage.removeItem(SESSION_KEY);

        location.href = "../auth/login.html";
    }

    function currentUser() {
        return getSession();
    }

    async function requireRole(roles) {
        const session = getSession();

        if (!session || !roles.includes(session.role)) {
            location.href = "../auth/login.html";
            return null;
        }

        const { data, error } = await db().auth.getSession();

        if (error || !data.session) {
            sessionStorage.removeItem(SESSION_KEY);
            location.href = "../auth/login.html";
            return null;
        }

        if (data.session.user.id !== session.id) {
            sessionStorage.removeItem(SESSION_KEY);
            location.href = "../auth/login.html";
            return null;
        }

        return session;
    }

    window.EduvoraAuth = {
        loginAdmin,
        requestOtp,
        verifyOtp,
        logout,
        currentUser,
        requireRole,
        getSession
    };
})();
