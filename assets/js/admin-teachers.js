(() => {
  "use strict";

  const db = () => window.supabaseClient;

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const notify = (message, type = "success") => {
    if (window.EduvoraNotifications?.show) {
      window.EduvoraNotifications.show(message, type);
    } else {
      alert(message);
    }
  };

  const getSubjectNames = (teacher) => {
    const relations = teacher.teacher_subjects || [];

    return relations
      .map((item) => item.subjects?.name)
      .filter(Boolean)
      .join(", ") || "Belum diatur";
  };

  async function loadTeachers() {
    const tbody = document.querySelector("[data-admin-teacher-list]");
    if (!tbody) return;

    tbody.innerHTML = `
      <tr>
        <td colspan="5">Memuat data guru...</td>
      </tr>
    `;

    try {
      const { data, error } = await db()
        .from("teacher_profiles")
        .select(`
          id,
          education,
          gender,
          experience,
          teaching_method,
          description,
          district,
          fee,
          verified,
          profiles!teacher_profiles_id_fkey (
            full_name,
            whatsapp,
            role
          ),
          teacher_subjects (
            subjects (
              name
            )
          )
        `)
        .order("verified", { ascending: true });

      if (error) throw error;

      renderTeachers(data || []);
    } catch (error) {
      console.error("Gagal memuat data guru:", error);
      tbody.innerHTML = `
        <tr>
          <td colspan="5">Gagal memuat data guru: ${escapeHTML(error.message)}</td>
        </tr>
      `;
    }
  }

  function renderTeachers(teachers) {
    const tbody = document.querySelector("[data-admin-teacher-list]");
    if (!tbody) return;

    if (!teachers.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">Belum ada data guru.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = teachers.map((teacher) => {
      const name = teacher.profiles?.full_name || "Nama belum diisi";
      const subject = getSubjectNames(teacher);
      const district = teacher.district || "Belum diatur";
      const verified = teacher.verified === true;

      return `
        <tr data-teacher-row="${escapeHTML(teacher.id)}">
          <td>${escapeHTML(name)}</td>
          <td>${escapeHTML(subject)}</td>
          <td>${escapeHTML(district)}</td>
          <td>
            ${
              verified
                ? '<span class="tag">Terverifikasi</span>'
                : '<span class="tag orange">Perlu ditinjau</span>'
            }
          </td>
          <td>
            <button
              class="btn btn-soft btn-small"
              type="button"
              data-teacher-detail="${escapeHTML(teacher.id)}"
            >
              Detail
            </button>

            <button
              class="btn btn-primary btn-small"
              type="button"
              data-teacher-verify="${escapeHTML(teacher.id)}"
              data-verified="${verified}"
            >
              ${verified ? "Batalkan verifikasi" : "Verifikasi"}
            </button>
          </td>
        </tr>
      `;
    }).join("");

    bindActions(teachers);
  }

  function bindActions(teachers) {
    const tbody = document.querySelector("[data-admin-teacher-list]");

    tbody.querySelectorAll("[data-teacher-detail]").forEach((button) => {
      button.addEventListener("click", () => {
        const teacher = teachers.find(
          (item) => item.id === button.dataset.teacherDetail
        );

        if (teacher) showDetail(teacher);
      });
    });

    tbody.querySelectorAll("[data-teacher-verify]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.teacherVerify;
        const currentlyVerified = button.dataset.verified === "true";
        const nextStatus = !currentlyVerified;

        const message = nextStatus
          ? "Verifikasi profil guru ini?"
          : "Batalkan verifikasi guru ini?";

        if (!confirm(message)) return;

        button.disabled = true;

        try {
          const { error } = await db()
            .from("teacher_profiles")
            .update({ verified: nextStatus })
            .eq("id", id);

          if (error) throw error;

          notify(
            nextStatus
              ? "Guru berhasil diverifikasi."
              : "Verifikasi guru dibatalkan."
          );

          await loadTeachers();
        } catch (error) {
          console.error(error);
          notify("Gagal mengubah status: " + error.message, "error");
          button.disabled = false;
        }
      });
    });
  }

  function showDetail(teacher) {
    const name = teacher.profiles?.full_name || "Nama belum diisi";
    const subject = getSubjectNames(teacher);

    alert(
      "DETAIL GURU\n\n" +
      "Nama: " + name + "\n" +
      "Bidang: " + subject + "\n" +
      "Lokasi: " + (teacher.district || "-") + "\n" +
      "Pendidikan: " + (teacher.education || "-") + "\n" +
      "Jenis kelamin: " + (teacher.gender || "-") + "\n" +
      "Pengalaman: " + (teacher.experience || "-") + "\n" +
      "Metode mengajar: " + (teacher.teaching_method || "-") + "\n" +
      "Biaya: Rp" + Number(teacher.fee || 0).toLocaleString("id-ID") + "\n" +
      "Deskripsi: " + (teacher.description || "-") + "\n" +
      "Status: " + (teacher.verified ? "Terverifikasi" : "Belum diverifikasi")
    );
  }

  document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.querySelector("[data-admin-teacher-list]");
    if (!tbody) return;

    loadTeachers();

    const addButton = document.querySelector("[data-admin-add-teacher]");
    if (addButton) {
      addButton.addEventListener("click", () => {
        notify(
          "Akun guru dibuat melalui proses pendaftaran/login guru. Admin dapat memverifikasi profil guru dari halaman ini.",
          "info"
        );
      });
    }
  });

  window.EduvoraAdminTeachers = {
    loadTeachers
  };
})();