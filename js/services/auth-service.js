
/* ==========================================
   EDUVORA - AUTH SERVICE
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

    function client() {
        if (!window.supabaseClient) {
            throw new Error("Supabase belum terhubung.");
        }

        return window.supabaseClient;
    }

    function saveSession(user) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }

    function getSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY));
        } catch {
            return null;
        }
    }

    async function loginAdmin(email, password) {
        const { data, error } = await client().auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password
        });

        if (error) throw error;

        const { data: profile, error: profileError } = await client()
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .maybeSingle();

        if (profileError) {
            await client().auth.signOut();
            throw profileError;
        }

        if (!profile || profile.role !== "admin") {
            await client().auth.signOut();
            throw new Error("Akun ini bukan Admin Eduvora.");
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

        sessionStorage.setItem("eduvora_pending_email", email);
        sessionStorage.setItem("eduvora_pending_role", role);

        return {
            success: true,
            demoCode: DEMO_OTP
        };
    }

    async function verifyOtp(code) {
        if (String(code) !== DEMO_OTP) {
            throw new Error("Kode OTP salah. Gunakan 123456.");
        }

        const email = sessionStorage.getItem("eduvora_pending_email");
        const role = sessionStorage.getItem("eduvora_pending_role");

        if (!email || !role) {
            throw new Error("Sesi login tidak ditemukan.");
        }

        /*
         * OTP simulasi tidak membuat akun Auth Supabase.
         * ID simulasi disimpan di browser.
         * Penyimpanan ke tabel dengan foreign key auth.users
         * memerlukan akun Auth sungguhan.
         */
        const storageKey = `eduvora_demo_id_${role}_${email.toLowerCase()}`;

        let id = localStorage.getItem(storageKey);

        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem(storageKey, id);
        }

        const session = {
            id,
            email: email.toLowerCase(),
            name: email.split("@")[0],
            role,
            mode: "demo"
        };

        saveSession(session);

        sessionStorage.removeItem("eduvora_pending_email");
        sessionStorage.removeItem("eduvora_pending_role");

        return session;
    }

    async function logout() {
        const session = getSession();

        if (session?.mode === "supabase") {
            const { error } = await client().auth.signOut();
            if (error) throw error;
        }

        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem("eduvora_demo_logged_in");
        sessionStorage.removeItem("eduvora_demo_role");
        sessionStorage.removeItem("eduvora_demo_email");

        window.location.href = "../auth/login.html";
    }

    function currentUser() {
        return getSession();
    }

    function requireRole(roles) {
        const session = getSession();

        if (!session) {
            window.location.href = "../auth/login.html";
            return null;
        }

        if (!roles.includes(session.role)) {
            window.location.href = routes[session.role] || "../auth/login.html";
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
