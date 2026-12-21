
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("[data-request-form]");
    if (!form) return;

    const selected = JSON.parse(
        sessionStorage.getItem("eduvora_selected_teacher") || "null"
    );

    if (!selected) {
        alert("Silakan pilih guru terlebih dahulu.");
        location.href = "search.html";
        return;
    }

    const hidden = form.querySelector('[name="teacher"]');
    if (hidden) hidden.value = selected.name;

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const user = window.EduvoraAuth.currentUser();

        if (!user) {
            alert("Silakan login kembali.");
            return;
        }

        if (user.mode !== "supabase") {
            alert(
                "Pengajuan ke database membutuhkan akun Supabase. " +
                "OTP simulasi belum mempunyai identitas database."
            );
            return;
        }

        try {
            const values = Object.fromEntries(new FormData(form).entries());

            const request = await window.EduvoraRequestService.create({
                parent_id: user.id,
                teacher_id: selected.id,
                child_grade: values.child_grade,
                requested_schedule: {
                    schedule: values.schedule || "",
                    day: values.day || "",
                    time: values.time || ""
                },
                note: values.note || ""
            });

            sessionStorage.setItem(
                "eduvora_latest_request",
                JSON.stringify(request)
            );

            location.href = "request-success.html";
        } catch (error) {
            console.error(error);
            alert("Pengajuan gagal: " + error.message);
        }
    });
});
