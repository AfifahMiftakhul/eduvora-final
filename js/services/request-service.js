
/* ==========================================
   EDUVORA - LESSON REQUEST SERVICE
========================================== */

(() => {
    "use strict";

    const db = () => window.supabaseClient;

    async function create(payload) {
        const { data, error } = await db()
            .from("lesson_requests")
            .insert({
                parent_id: payload.parent_id,
                teacher_id: payload.teacher_id,
                child_grade: Number(payload.child_grade),
                requested_schedule: payload.requested_schedule,
                note: payload.note || null,
                status: "menunggu"
            })
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function getForParent(parentId) {
        const { data, error } = await db()
            .from("lesson_requests")
            .select(`
                *,
                teacher_profiles (
                    fee,
                    profiles (
                        full_name
                    )
                ),
                payments (
                    id,
                    tutor_fee,
                    service_fee,
                    total_amount,
                    status
                )
            `)
            .eq("parent_id", parentId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function getForTeacher(teacherId) {
        const { data, error } = await db()
            .from("lesson_requests")
            .select(`
                *,
                profiles!lesson_requests_parent_id_fkey (
                    full_name,
                    whatsapp
                )
            `)
            .eq("teacher_id", teacherId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function getAll() {
        const { data, error } = await db()
            .from("lesson_requests")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function updateStatus(id, status) {
        const allowed = [
            "menunggu",
            "diterima",
            "ditolak",
            "berlangsung",
            "selesai",
            "dibatalkan"
        ];

        if (!allowed.includes(status)) {
            throw new Error("Status permintaan tidak valid.");
        }

        const { data, error } = await db()
            .from("lesson_requests")
            .update({ status })
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    window.EduvoraRequestService = {
        create,
        getForParent,
        getForTeacher,
        getAll,
        updateStatus
    };
})();
