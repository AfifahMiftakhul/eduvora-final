(() => {
  "use strict";

  const service = () => window.EduvoraAdminService;

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const rupiah = (value) =>
    "Rp" + Number(value || 0).toLocaleString("id-ID");

  const dateFormat = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const statusLabel = (status) => ({
    pending: "Menunggu",
    accepted: "Diterima",
    rejected: "Ditolak",
    completed: "Selesai",
    paid: "Dibayar",
    success: "Berhasil",
    failed: "Gagal",
    refunded: "Dikembalikan"
  }[status] || status || "-");

  const statusClass = (status) => {
    if (["accepted", "completed", "paid", "success"].includes(status)) {
      return "green";
    }

    if (["rejected", "failed"].includes(status)) {
      return "red";
    }

    return "orange";
  };

  function toast(message, type = "success") {
    if (window.EduvoraNotifications?.show) {
      window.EduvoraNotifications.show(message, type);
    } else {
      alert(message);
    }
  }

  function setContent(html) {
    const content = document.querySelector(".content");
    if (content) content.innerHTML = html;
  }

  function loading() {
    setContent('<div class="panel">Memuat data dari Supabase...</div>');
  }

  function errorView(error) {
    console.error(error);

    setContent(`
      <div class="panel">
        <h3>Data gagal dimuat</h3>
        <p class="muted small">${escapeHTML(error.message)}</p>
        <button class="btn btn-primary" onclick="location.reload()">
          Coba lagi
        </button>
      </div>
    `);
  }

  async function dashboard() {
    loading();

    try {
      const stats = await service().getDashboardStats();

      setContent(`
        <div class="stat-grid">
          <div class="stat-card">
            <small>Total guru</small>
            <strong>${stats.totalGuru}</strong>
          </div>
          <div class="stat-card">
            <small>Orang tua</small>
            <strong>${stats.totalOrangTua}</strong>
          </div>
          <div class="stat-card">
            <small>Permintaan menunggu</small>
            <strong>${stats.permintaanAktif}</strong>
          </div>
          <div class="stat-card">
            <small>Total transaksi</small>
            <strong>${stats.totalPembayaran}</strong>
          </div>
        </div>

        <div class="panel stack">
          <h3>Selamat datang, Admin</h3>
          <p class="muted small">
            Berikut ringkasan data yang tersimpan di Eduvora.
          </p>
          <p>Pembayaran berstatus dibayar: <b>${stats.pembayaranSelesai}</b></p>
          <a class="btn btn-primary" href="requests.html">
            Kelola permintaan les
          </a>
        </div>
      `);
    } catch (error) {
      errorView(error);
    }
  }

  async function parents() {
    loading();

    try {
      const rows = await service().getParents();

      setContent(`
        <div class="row between wrap">
          <div>
            <h3>Data Orang Tua</h3>
            <p class="muted small">${rows.length} akun terdaftar</p>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>WhatsApp</th>
                <th>Tanggal bergabung</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows.map((item) => `
                    <tr>
                      <td>${escapeHTML(item.full_name)}</td>
                      <td>${escapeHTML(item.whatsapp || "-")}</td>
                      <td>${dateFormat(item.created_at)}</td>
                      <td><span class="tag">Terdaftar</span></td>
                    </tr>
                  `).join("")
                  : '<tr><td colspan="4">Belum ada orang tua terdaftar.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      `);
    } catch (error) {
      errorView(error);
    }
  }

  async function requests() {
    loading();

    try {
      const rows = await service().getRequests();

      setContent(`
        <div class="stack">
          <div>
            <h3>Permintaan Les</h3>
            <p class="muted small">
              Perbarui status berdasarkan hasil komunikasi dengan guru dan orang tua.
            </p>
          </div>

          ${
            rows.length
              ? rows.map((item) => `
                <article class="panel stack" data-request-card="${escapeHTML(item.id)}">
                  <div class="row between wrap">
                    <div>
                      <b>${escapeHTML(item.teacher_name)}</b>
                      <p class="muted small">
                        Orang tua: ${escapeHTML(item.parent_name)}
                        · Kelas ${escapeHTML(item.child_grade)} SD
                      </p>
                    </div>
                    <span class="tag ${statusClass(item.status)}">
                      ${escapeHTML(statusLabel(item.status))}
                    </span>
                  </div>

                  <p class="small">
                    <b>Jadwal:</b>
                    ${escapeHTML(JSON.stringify(item.requested_schedule || {}))}
                  </p>

                  <p class="small">
                    <b>Catatan orang tua:</b>
                    ${escapeHTML(item.note || "-")}
                  </p>

                  <p class="muted small">
                    Dibuat ${dateFormat(item.created_at)}
                  </p>

                  <div class="form-grid">
                    <div class="field">
                      <label for="status-${escapeHTML(item.id)}">
                        Status permintaan
                      </label>
                      <select id="status-${escapeHTML(item.id)}">
                        <option value="pending" ${item.status === "pending" ? "selected" : ""}>Menunggu</option>
                        <option value="accepted" ${item.status === "accepted" ? "selected" : ""}>Guru bersedia</option>
                        <option value="rejected" ${item.status === "rejected" ? "selected" : ""}>Guru tidak tersedia</option>
                        <option value="completed" ${item.status === "completed" ? "selected" : ""}>Sesi selesai</option>
                      </select>
                    </div>
                  </div>

                  <button
                    class="btn btn-primary"
                    type="button"
                    data-save-request="${escapeHTML(item.id)}"
                  >
                    Perbarui status
                  </button>
                </article>
              `).join("")
              : '<div class="panel">Belum ada permintaan les.</div>'
          }
        </div>
      `);

      document.querySelectorAll("[data-save-request]").forEach((button) => {
        button.addEventListener("click", async () => {
          const id = button.dataset.saveRequest;
          const select = document.getElementById("status-" + id);

          button.disabled = true;

          try {
            await service().updateRequestStatus(id, select.value);
            toast("Status permintaan berhasil diperbarui.");
            await requests();
          } catch (error) {
            console.error(error);
            toast("Gagal memperbarui status: " + error.message, "error");
            button.disabled = false;
          }
        });
      });
    } catch (error) {
      errorView(error);
    }
  }

  async function payments() {
    loading();

    try {
      const rows = await service().getPayments();

      const pending = rows.filter((item) => item.status === "pending").length;
      const paid = rows.filter((item) =>
        ["paid", "success"].includes(item.status)
      ).length;

      const heldFunds = rows
        .filter((item) => item.status === "paid")
        .reduce((total, item) => total + Number(item.total_amount || 0), 0);

      setContent(`
        <div class="stat-grid">
          <div class="stat-card">
            <small>Menunggu pembayaran</small>
            <strong>${pending}</strong>
          </div>
          <div class="stat-card">
            <small>Total dana berstatus dibayar</small>
            <strong>${rupiah(heldFunds)}</strong>
          </div>
          <div class="stat-card">
            <small>Pembayaran selesai/berhasil</small>
            <strong>${paid}</strong>
          </div>
          <div class="stat-card">
            <small>Total transaksi</small>
            <strong>${rows.length}</strong>
          </div>
        </div>

        <div class="notice warning">
          Status pembayaran ditampilkan sesuai database. Halaman ini belum
          memverifikasi transfer secara otomatis.
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Referensi</th>
                <th>Orang tua</th>
                <th>Guru</th>
                <th>Tarif guru</th>
                <th>Biaya layanan</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows.map((item) => `
                    <tr>
                      <td>${escapeHTML(item.id.slice(0, 8).toUpperCase())}</td>
                      <td>${escapeHTML(item.parent_name)}</td>
                      <td>${escapeHTML(item.teacher_name)}</td>
                      <td>${rupiah(item.tutor_fee)}</td>
                      <td>${rupiah(item.service_fee)}</td>
                      <td><b>${rupiah(item.total_amount)}</b></td>
                      <td>
                        <span class="tag ${statusClass(item.status)}">
                          ${escapeHTML(statusLabel(item.status))}
                        </span>
                      </td>
                    </tr>
                  `).join("")
                  : '<tr><td colspan="7">Belum ada transaksi.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      `);
    } catch (error) {
      errorView(error);
    }
  }

  async function reviews() {
    loading();

    try {
      const rows = await service().getReviews();

      setContent(`
        <div class="stack">
          <div>
            <h3>Ulasan Orang Tua</h3>
            <p class="muted small">${rows.length} ulasan tersimpan</p>
          </div>

          ${
            rows.length
              ? rows.map((item) => `
                <article class="panel stack">
                  <div class="row between wrap">
                    <div>
                      <b>${escapeHTML(item.parent_name)}</b>
                      <p class="muted small">
                        Untuk guru ${escapeHTML(item.teacher_name)}
                      </p>
                    </div>
                    <span class="tag">${"★".repeat(Math.max(0, Math.min(5, Number(item.rating))))} (${escapeHTML(item.rating)}/5)</span>
                  </div>

                  <p>${escapeHTML(item.comment || "Tidak ada komentar.")}</p>
                  <p class="muted small">${dateFormat(item.created_at)}</p>

                  <button
                    class="btn btn-outline btn-small"
                    type="button"
                    data-delete-review="${escapeHTML(item.id)}"
                  >
                    Hapus ulasan
                  </button>
                </article>
              `).join("")
              : '<div class="panel">Belum ada ulasan dari orang tua.</div>'
          }
        </div>
      `);

      document.querySelectorAll("[data-delete-review]").forEach((button) => {
        button.addEventListener("click", async () => {
          if (!confirm("Yakin ingin menghapus ulasan ini?")) return;

          button.disabled = true;

          try {
            await service().deleteReview(button.dataset.deleteReview);
            toast("Ulasan berhasil dihapus.");
            await reviews();
          } catch (error) {
            console.error(error);
            toast("Gagal menghapus ulasan: " + error.message, "error");
            button.disabled = false;
          }
        });
      });
    } catch (error) {
      errorView(error);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const path = location.pathname.toLowerCase();

    if (path.endsWith("/dashboard.html")) dashboard();
    else if (path.endsWith("/parents.html")) parents();
    else if (path.endsWith("/requests.html")) requests();
    else if (path.endsWith("/payments.html")) payments();
    else if (path.endsWith("/reviews.html")) reviews();
  });
})();