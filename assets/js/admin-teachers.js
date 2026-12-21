
// ==========================================
// EDUVORA - ADMIN TEACHERS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const listContainer = document.querySelector("[data-admin-teacher-list]");
    const searchInput = document.querySelector("[data-admin-teacher-search]");
    const addForm = document.querySelector("[data-admin-teacher-form]");

    if (!listContainer || !window.EduvoraTeachers) return;

    const { getAll, save, escapeHTML } = window.EduvoraTeachers;

    function renderTeachers() {

        const keyword = searchInput?.value.trim().toLowerCase() || "";

        const teachers = getAll().filter(teacher => {
            return (
                teacher.name.toLowerCase().includes(keyword) ||
                teacher.subject.toLowerCase().includes(keyword) ||
                teacher.district.toLowerCase().includes(keyword)
            );
        });

        if (!teachers.length) {
            listContainer.innerHTML = `
                <div class="panel empty-state">
                    <div class="emoji">👩‍🏫</div>
                    <h3>Guru tidak ditemukan</h3>
                    <p>Belum ada data guru yang sesuai.</p>
                </div>
            `;
            return;
        }

        listContainer.innerHTML = teachers.map(teacher => `
            <article class="panel teacher-card">

                <div class="avatar">
                    ${escapeHTML(teacher.initial || teacher.name.substring(0, 2))}
                </div>

                <div>
                    <h3>${escapeHTML(teacher.name)}</h3>

                    <div class="teacher-meta">
                        <span>${escapeHTML(teacher.subject)}</span>
                        <span>•</span>
                        <span>${escapeHTML(teacher.district)}</span>
                    </div>

                    <div>
                        <span class="tag ${teacher.verified ? "" : "orange"}">
                            ${teacher.verified ? "Terverifikasi" : "Belum diverifikasi"}
                        </span>
                    </div>
                </div>

                <div class="stack">
                    <button
                        class="btn ${teacher.verified ? "btn-outline" : "btn-primary"} btn-small"
                        data-verify="${escapeHTML(teacher.id)}"
                    >
                        ${teacher.verified ? "Batalkan verifikasi" : "Verifikasi"}
                    </button>

                    <button
                        class="btn btn-danger btn-small"
                        data-delete="${escapeHTML(teacher.id)}"
                    >
                        Hapus
                    </button>
                </div>

            </article>
        `).join("");
    }

    // Tambah guru
    if (addForm) {
        addForm.addEventListener("submit", event => {

            event.preventDefault();

            const formData = new FormData(addForm);
            const data = Object.fromEntries(formData.entries());

            if (!data.name || !data.subject || !data.district) {
                alert("Nama, bidang les, dan kecamatan wajib diisi.");
                return;
            }

            const teachers = getAll();

            const newTeacher = {
                id: "guru-" + Date.now(),
                name: data.name.trim(),
                initial: data.name.trim().substring(0, 2).toUpperCase(),
                subject: data.subject,
                education: data.education || "-",
                gender: data.gender || "-",
                district: data.district,
                grades: data.grades || "SD kelas 1–6",
                days: data.days || "-",
                times: data.times || "-",
                experience: data.experience || "-",
                price: Number(data.price) || 0,
                rating: 0,
                verified: false,
                description: data.description || ""
            };

            teachers.push(newTeacher);

            save(teachers);

            addForm.reset();

            renderTeachers();

            alert("Guru berhasil ditambahkan. Silakan verifikasi sebelum ditampilkan kepada Orang Tua.");
        });
    }

    // Tombol verifikasi dan hapus
    listContainer.addEventListener("click", event => {

        const verifyButton = event.target.closest("[data-verify]");
        const deleteButton = event.target.closest("[data-delete]");

        if (verifyButton) {

            const id = verifyButton.dataset.verify;

            const teachers = getAll().map(teacher => {
                if (teacher.id === id) {
                    return {
                        ...teacher,
                        verified: !teacher.verified
                    };
                }

                return teacher;
            });

            save(teachers);
            renderTeachers();

        }

        if (deleteButton) {

            const id = deleteButton.dataset.delete;

            if (!confirm("Apakah kamu yakin ingin menghapus guru ini?")) {
                return;
            }

            const teachers = getAll().filter(
                teacher => teacher.id !== id
            );

            save(teachers);
            renderTeachers();

            alert("Data guru berhasil dihapus.");

        }

    });

    // Pencarian
    searchInput?.addEventListener("input", renderTeachers);

    // Perbarui tampilan jika data berubah
    window.addEventListener("eduvora:teachers-updated", renderTeachers);

    renderTeachers();

});
