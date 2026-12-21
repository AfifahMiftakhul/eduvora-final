(() => {
  "use strict";

  const db = () => {
    if (!window.supabaseClient) {
      throw new Error("Supabase belum terhubung.");
    }
    return window.supabaseClient;
  };

  async function countRows(table, filters = []) {
    let query = db().from(table).select("*", {
      count: "exact",
      head: true
    });

    filters.forEach(([column, value]) => {
      query = query.eq(column, value);
    });

    const { count, error } = await query;
    if (error) throw error;

    return count || 0;
  }

  async function getDashboardStats() {
    const [
      totalGuru,
      totalOrangTua,
      permintaanAktif,
      totalPembayaran,
      pembayaranSelesai
    ] = await Promise.all([
      countRows("teacher_profiles"),
      countRows("profiles", [["role", "parent"]]),
      countRows("lesson_requests", [["status", "pending"]]),
      countRows("payments"),
      countRows("payments", [["status", "paid"]])
    ]);

    return {
      totalGuru,
      totalOrangTua,
      permintaanAktif,
      totalPembayaran,
      pembayaranSelesai
    };
  }

  async function getParents() {
    const { data, error } = await db()
      .from("profiles")
      .select("id, full_name, whatsapp, role, created_at")
      .eq("role", "parent")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async function getRequests() {
    const client = db();

    const [requestsResult, parentsResult, teachersResult] =
      await Promise.all([
        client.from("lesson_requests")
          .select("id, parent_id, teacher_id, child_grade, requested_schedule, note, status, created_at")
          .order("created_at", { ascending: false }),

        client.from("profiles")
          .select("id, full_name")
          .eq("role", "parent"),

        client.from("teacher_profiles")
          .select("id, profiles!teacher_profiles_id_fkey(full_name)")
      ]);

    if (requestsResult.error) throw requestsResult.error;
    if (parentsResult.error) throw parentsResult.error;
    if (teachersResult.error) throw teachersResult.error;

    const parents = Object.fromEntries(
      (parentsResult.data || []).map((item) => [item.id, item.full_name])
    );

    const teachers = Object.fromEntries(
      (teachersResult.data || []).map((item) => [
        item.id,
        item.profiles?.full_name || "Nama guru belum tersedia"
      ])
    );

    return (requestsResult.data || []).map((item) => ({
      ...item,
      parent_name: parents[item.parent_id] || "Orang tua",
      teacher_name: teachers[item.teacher_id] || "Guru"
    }));
  }

  async function updateRequestStatus(id, status) {
    const allowed = ["pending", "accepted", "rejected", "completed"];

    if (!allowed.includes(status)) {
      throw new Error("Status permintaan tidak valid.");
    }

    const { data, error } = await db()
      .from("lesson_requests")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function getPayments() {
    const client = db();

    const [paymentsResult, requestsResult, teachersResult, parentsResult] =
      await Promise.all([
        client.from("payments")
          .select("id, request_id, tutor_fee, service_fee, total_amount, status, created_at")
          .order("created_at", { ascending: false }),

        client.from("lesson_requests")
          .select("id, parent_id, teacher_id"),

        client.from("teacher_profiles")
          .select("id, profiles!teacher_profiles_id_fkey(full_name)"),

        client.from("profiles")
          .select("id, full_name")
          .eq("role", "parent")
      ]);

    if (paymentsResult.error) throw paymentsResult.error;
    if (requestsResult.error) throw requestsResult.error;
    if (teachersResult.error) throw teachersResult.error;
    if (parentsResult.error) throw parentsResult.error;

    const requests = Object.fromEntries(
      (requestsResult.data || []).map((item) => [item.id, item])
    );

    const teachers = Object.fromEntries(
      (teachersResult.data || []).map((item) => [
        item.id,
        item.profiles?.full_name || "Guru"
      ])
    );

    const parents = Object.fromEntries(
      (parentsResult.data || []).map((item) => [item.id, item.full_name])
    );

    return (paymentsResult.data || []).map((payment) => {
      const request = requests[payment.request_id];

      return {
        ...payment,
        teacher_name: request
          ? teachers[request.teacher_id] || "Guru"
          : "Tidak tersedia",
        parent_name: request
          ? parents[request.parent_id] || "Orang tua"
          : "Tidak tersedia"
      };
    });
  }

  async function getReviews() {
    const client = db();

    const [reviewsResult, parentsResult, teachersResult] =
      await Promise.all([
        client.from("reviews")
          .select("id, parent_id, teacher_id, request_id, rating, comment, created_at")
          .order("created_at", { ascending: false }),

        client.from("profiles")
          .select("id, full_name"),

        client.from("teacher_profiles")
          .select("id, profiles!teacher_profiles_id_fkey(full_name)")
      ]);

    if (reviewsResult.error) throw reviewsResult.error;
    if (parentsResult.error) throw parentsResult.error;
    if (teachersResult.error) throw teachersResult.error;

    const parents = Object.fromEntries(
      (parentsResult.data || []).map((item) => [item.id, item.full_name])
    );

    const teachers = Object.fromEntries(
      (teachersResult.data || []).map((item) => [
        item.id,
        item.profiles?.full_name || "Guru"
      ])
    );

    return (reviewsResult.data || []).map((item) => ({
      ...item,
      parent_name: parents[item.parent_id] || "Orang tua",
      teacher_name: teachers[item.teacher_id] || "Guru"
    }));
  }

  async function deleteReview(id) {
    const { error } = await db()
      .from("reviews")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  }

  window.EduvoraAdminService = {
    getDashboardStats,
    getParents,
    getRequests,
    updateRequestStatus,
    getPayments,
    getReviews,
    deleteReview
  };
})();