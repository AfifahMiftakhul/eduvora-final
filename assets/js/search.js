
// ==========================================
// EDUVORA - PENCARIAN GURU (PARENT)
// Menampilkan guru yang sudah terverifikasi
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const list = document.querySelector("[data-teacher-list]");
    const form = document.querySelector("[data-search-form]");
    const sort = document.querySelector("[data-sort]");
    const resetButton = document.querySelector("[data-reset]");

    if (!list || !window.EduvoraTeachers) {
        console.error("Data guru Eduvora belum tersedia.");
        return;
    }

    const { getVerified, escapeHTML } = window.EduvoraTeachers;

    const formatRupiah = (price) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(Number(price) || 0);
    };

    function getSelectedValues(name) {
        if (!form) return [];

        return Array.from(
            form.querySelectorAll(`input[name="${name}"]:checked`)
        ).map(input => input.value);
    }

    function matchesList(teacherValue, selectedValues) {
        if (!selectedValues.length) return true;

        const value = String(teacherValue || "").toLowerCase();

        return selectedValues.some(item =>
            value.includes(item.toLowerCase())
        );
    }

    function getFilteredTeachers() {
        let teachers = getVerified();

        if (!form) return teachers;

        const formData = new FormData(form);

        const subject = formData.get("subject") || "";
        const grade = formData.get("grade") || "";
        const district = formData.get("district") || "";
        const gender = formData.get("gender") || "";

        const days = getSelectedValues("day");
        const times = getSelectedValues("time");

        teachers = teachers.filter(teacher => {
            const subjectMatch =
                !subject || teacher.subject === subject;

            const gradeMatch =
                !grade ||
                String(teacher.grades || "")
                    .toLowerCase()
                    .includes(grade.toLowerCase());

            const districtMatch =
                !district || teacher.district === district;

            const genderMatch =
                !gender || teacher.gender === gender;

            const dayMatch =
                matchesList(teacher.days, days);

            const timeMatch =
                matchesList(teacher.times, times);

            return (
                subjectMatch &&
                gradeMatch &&
                districtMatch &&
                genderMatch &&
                dayMatch &&
                timeMatch
            );
        });

        return teachers;
    }

    function renderTeachers() {
        let teachers = getFilteredTeachers();

        if (sort?.value === "low") {
            teachers.sort((a, b) => a.price - b.price);
        } else if (sort?.value === "high") {
            teachers.sort((a, b) => b.price - a.price);
        }

        if (!teachers.length) {
            list.innerHTML = `
                <div class="panel empty-state">
                    <div class="emoji">🔎</div>
                    <h3>Guru belum ditemukan</h3>
                    <p>
                        Belum ada guru terverifikasi yang sesuai
                        dengan kriteria pencarian Anda.
                    </p>
                    <button
                        type="button"
                        class="btn btn-outline btn-small"
                        data-empty-reset
                    >
                        Reset pencarian
                    </button>
                </div>
            `;
            return;
        }

        list.innerHTML = teachers.map(teacher => `
            <article class="panel teacher-card">
                <div class="avatar">
                    ${escapeHTML(
                        teacher.initial ||
                        String(teacher.name || "").substring(0, 2)
                    )}
                </div>

                <div>
                    <div class="row wrap">
                        <h3>${escapeHTML(teacher.name)}</h3>
                        <span class="tag">Terverifikasi</span>
                    </div>

                    <div class="teacher-meta">
                        ${escapeHTML(teacher.subject)}
                        · ${escapeHTML(teacher.education || "-")}
                        · ${escapeHTML(teacher.gender || "-")}
                    </div>

                    <div class="teacher-meta">
                        ${escapeHTML(teacher.district)}
                        , Sleman
                        · ${escapeHTML(teacher.grades || "-")}
                        · ${escapeHTML(teacher.days || "-")}
                    </div>

                    <span class="price">
                        ${formatRupiah(teacher.price)} / pertemuan
                    </span>
                </div>

                <a
                    class="btn btn-primary btn-small teacher-action"
                    href="teacher-profile.html?id=${encodeURIComponent(teacher.id)}"
                >
                    Lihat profil
                </a>
            </article>
        `).join("");
    }

    // Jalankan pencarian ketika form dikirim
    form?.addEventListener("submit", event => {
        event.preventDefault();
        renderTeachers();
    });

    // Urutkan harga
    sort?.addEventListener("change", renderTeachers);

    // Reset semua filter
    function resetSearch() {
        form?.reset();

        if (sort) {
            sort.value = "";
        }

        renderTeachers();
    }

    resetButton?.addEventListener("click", resetSearch);

    // Tombol reset pada kondisi hasil kosong
    list.addEventListener("click", event => {
        if (event.target.closest("[data-empty-reset]")) {
            resetSearch();
        }
    });

    // Perbarui daftar jika data guru berubah
    window.addEventListener("eduvora:teachers-updated", renderTeachers);

    // Tampilkan data awal
    renderTeachers();
});
