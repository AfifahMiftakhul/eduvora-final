
/* ==========================================
   EDUVORA - ADMIN SERVICE
========================================== */

(() => {
    "use strict";

    const db = () => window.supabaseClient;

    async function getDashboardStats() {
        const tables = [
            "profiles",
            "teacher_profiles",
            "lesson_requests",
            "payments",
            "reviews"
        ];

        const results = await Promise.all(
            tables.map(async table => {
                const { count, error } = await db()
                    .from(table)
                    .select("*", { count: "exact", head: true });

                if (error) throw error;

                return [table, count || 0];
            })
        );

        return Object.fromEntries(results);
    }

    async function getParents() {
        const { data, error } = await db()
            .from("profiles")
            .select("*")
            .eq("role", "parent")
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function getReviews() {
        const { data, error } = await db()
            .from("reviews")
            .select(`
                *,
                profiles (
                    full_name
                )
            `)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function deleteReview(id) {
        const { error } = await db()
            .from("reviews")
            .delete()
            .eq("id", id);

        if (error) throw error;

        return true;
    }

    async function getRequests() {
        return window.EduvoraRequestService.getAll();
    }

    async function getPayments() {
        return window.EduvoraPaymentService.getAll();
    }

    window.EduvoraAdminService = {
        getDashboardStats,
        getParents,
        getReviews,
        deleteReview,
        getRequests,
        getPayments
    };
})();
