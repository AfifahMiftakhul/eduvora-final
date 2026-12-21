
/* ==========================================
   EDUVORA - PAYMENT SERVICE
========================================== */

(() => {
    "use strict";

    const db = () => window.supabaseClient;

    async function create(payload) {
        const tutorFee = Number(payload.tutor_fee);
        const serviceFee = Number(payload.service_fee ?? 5000);

        if (!Number.isFinite(tutorFee) || tutorFee <= 0) {
            throw new Error("Biaya guru tidak valid.");
        }

        const { data, error } = await db()
            .from("payments")
            .insert({
                request_id: payload.request_id,
                tutor_fee: tutorFee,
                service_fee: serviceFee,
                total_amount: tutorFee + serviceFee,
                status: "menunggu"
            })
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function getAll() {
        const { data, error } = await db()
            .from("payments")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    }

    async function getByRequest(requestId) {
        const { data, error } = await db()
            .from("payments")
            .select("*")
            .eq("request_id", requestId)
            .maybeSingle();

        if (error) throw error;

        return data;
    }

    async function updateStatus(id, status) {
        const allowed = [
            "menunggu",
            "dibayar",
            "berhasil",
            "gagal",
            "dikembalikan"
        ];

        if (!allowed.includes(status)) {
            throw new Error("Status pembayaran tidak valid.");
        }

        const { data, error } = await db()
            .from("payments")
            .update({ status })
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    window.EduvoraPaymentService = {
        create,
        getAll,
        getByRequest,
        updateStatus
    };
})();
