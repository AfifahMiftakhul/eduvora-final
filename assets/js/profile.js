
document.addEventListener("DOMContentLoaded", async () => {
    const container = document.querySelector("[data-profile-teacher]");
    if (!container) return;

    const id = new URLSearchParams(location.search).get("id");

    if (!id) {
        container.textContent = "Guru tidak ditemukan.";
        return;
    }

    const money = n => new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(n) || 0);

    try {
        const teacher = await window.EduvoraTeacherService.getById(id);
        const name = teacher.profiles?.full_name || "Guru Eduvora";

        const subjects = (teacher.teacher_subjects || [])
            .map(x => x.subjects?.name)
            .filter(Boolean)
            .join(", ");

        const schedules = (teacher.teacher_schedules || [])
            .map(s => `${s.day_of_week}: ${s.start_time} - ${s.end_time}`)
            .join(", ");

        const values = {
            "[data-teacher-name]": name,
            "[data-teacher-subject]": subjects,
            "[data-teacher-price]": money(teacher.fee),
            "[data-teacher-initial]": name.slice(0, 2).toUpperCase(),
            "[data-teacher-district]": (teacher.district || "-") + ", Sleman",
            "[data-total-price]": money(Number(teacher.fee) + 5000)
        };

        Object.entries(values).forEach(([selector, value]) => {
            document.querySelectorAll(selector).forEach(el => {
                el.textContent = value;
            });
        });

        document.querySelectorAll("[data-teacher-education]")
            .forEach(el => el.textContent = teacher.education || "-");

        document.querySelectorAll("[data-teacher-experience]")
            .forEach(el => el.textContent = teacher.experience || "-");

        document.querySelectorAll("[data-teacher-description]")
            .forEach(el => el.textContent = teacher.description || "-");

        document.querySelectorAll("[data-teacher-schedule]")
            .forEach(el => el.textContent = schedules || "-");

        sessionStorage.setItem("eduvora_selected_teacher", JSON.stringify({
            id: teacher.id,
            name,
            fee: teacher.fee
        }));

    } catch (error) {
        console.error(error);
        alert("Gagal memuat profil guru: " + error.message);
    }
});
