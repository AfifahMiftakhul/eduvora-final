
document.addEventListener("DOMContentLoaded", async () => {
    const user = window.EduvoraAuth.currentUser();
    if (!user) return;

    const money = n => new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(n) || 0);

    function set(selector, value) {
        document.querySelectorAll(selector).forEach(el => {
            el.textContent = value ?? "-";
        });
    }

    try {
        const latest = JSON.parse(
            sessionStorage.getItem("eduvora_latest_request") || "null"
        );

        if (latest) {
            set("[data-request-total]", money(latest.total_amount || 0));
            set("[data-request-parent]", user.email);
            set("[data-request-teacher]", "Guru pilihan");
            set("[data-request-status]", latest.status);
        }

        if (user.mode === "supabase") {
            const requests = await window.EduvoraRequestService
                .getForParent(user.id);

            const current = requests[0];

            if (current) {
                set("[data-request-status]", current.status);
                set("[data-request-teacher]",
                    current.teacher_profiles?.profiles?.full_name || "-");
                set("[data-request-total]",
                    money(current.payments?.[0]?.total_amount || 0));
            }
        }
    } catch (error) {
        console.error("Gagal memuat status:", error);
    }
});
