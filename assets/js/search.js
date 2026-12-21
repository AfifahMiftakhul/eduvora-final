
document.addEventListener("DOMContentLoaded", async () => {
    const list = document.querySelector("[data-teacher-list]");
    if (!list) return;

    const sort = document.querySelector("[data-sort]");
    const form = document.querySelector("[data-search-form]");

    const money = n => new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(n) || 0);

    let teachers = [];

    function getName(t) {
        return t.profiles?.full_name || "Guru Eduvora";
    }

    function getSubjects(t) {
        return (t.teacher_subjects || [])
            .map(x => x.subjects?.name)
            .filter(Boolean)
            .join(", ");
    }

    function render() {
        let result = [...teachers];

        if (sort?.value === "low") {
            result.sort((a, b) => a.fee - b.fee);
        } else if (sort?.value === "high") {
            result.sort((a, b) => b.fee - a.fee);
        }

        if (!result.length) {
            list.innerHTML = `
                <div class="panel empty-state">
                    <div class="emoji">🔎</div>
                    <h3>Guru belum ditemukan</h3>
                    <p>Belum ada guru terverifikasi yang sesuai.</p>
                </div>`;
            return;
        }

        list.innerHTML = result.map(t => `
            <article class="panel teacher-card">
                <div class="avatar">
                    ${escapeHTML(getName(t).slice(0, 2).toUpperCase())}
                </div>
                <div>
                    <div class="row wrap">
                        <h3>${escapeHTML(getName(t))}</h3>
                        <span class="tag">Terverifikasi</span>
                    </div>
                    <div class="teacher-meta">
                        ${escapeHTML(getSubjects(t))}
                        · ${escapeHTML(t.education || "-")}
                        · ${escapeHTML(t.gender || "-")}
                    </div>
                    <div class="teacher-meta">
                        ${escapeHTML(t.district || "-")}, Sleman
                    </div>
                    <span class="price">${money(t.fee)} / pertemuan</span>
                </div>
                <a class="btn btn-primary btn-small teacher-action"
                   href="teacher-profile.html?id=${encodeURIComponent(t.id)}">
                   Lihat profil
                </a>
            </article>
        `).join("");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#39;"
        })[c]);
    }

    async function loadTeachers() {
        list.innerHTML = '<p class="panel">Memuat data guru...</p>';

        try {
            const filters = {};

            const params = new URLSearchParams(location.search);
            filters.subject = params.get("subject") || "";
            filters.district = params.get("district") || "";
            filters.gender = params.get("gender") || "";

            teachers = await window.EduvoraTeacherService.getAll(filters);
            render();
        } catch (error) {
            console.error(error);
            list.innerHTML = `
                <div class="panel empty-state">
                    <h3>Data guru belum dapat dimuat</h3>
                    <p>${escapeHTML(error.message)}</p>
                </div>`;
        }
    }

    sort?.addEventListener("change", render);

    form?.addEventListener("submit", async event => {
        event.preventDefault();
        await loadTeachers();
    });

    await loadTeachers();
});
