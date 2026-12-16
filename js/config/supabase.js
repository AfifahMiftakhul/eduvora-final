
// ==========================================
// EDUVORA - SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL =
    "https://bpwsmtbrgbqzkzlieipf.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_G_P1gvRbLzW1TjZ2Qm2AIQ_A_QZSLeR";

// Membuat koneksi Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
