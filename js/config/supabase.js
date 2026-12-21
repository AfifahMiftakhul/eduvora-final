
/* ==========================================
   EDUVORA - SUPABASE CONFIG
========================================== */

(() => {
    "use strict";

    const SUPABASE_URL = "https://bpwsmtbrgbqzkzlieipf.supabase.co";

    const SUPABASE_PUBLISHABLE_KEY =
        "sb_publishable_G_P1gvRbLzW1TjZ2Qm2AIQ_A_QZSLeR";

    if (!window.supabase) {
        console.error("Supabase SDK belum dimuat.");
        return;
    }

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    console.info("Eduvora: Supabase berhasil diinisialisasi.");
})();
