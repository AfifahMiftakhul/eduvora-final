
/* ==========================================
   EDUVORA - TEACHER SERVICE
   Supabase Integration
========================================== */

(() => {
    "use strict";

    const db = () => {
        if (!window.supabaseClient) {
            throw new Error("Supabase belum terhubung.");
        }
        return window.supabaseClient;
    };

    async function getAll(filters = {}) {
        let query = db()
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
                profiles!inner (
                    id,
                    full_name,
                    whatsapp
                ),
                teacher_subjects (
                    subject_id,
                    subjects (
                        id,
                        name
                    )
                ),
                teacher_schedules (
                    id,
                    day_of_week,
                    start_time,
                    end_time
                )
            `)
            .eq("verified", true);

        if (filters.district) {
            query = query.eq("district", filters.district);
        }

        if (filters.gender) {
            query = query.eq("gender", filters.gender);
        }

        const { data, error } = await query.order("fee");

        if (error) throw error;

        let teachers = data || [];

        if (filters.subject) {
            teachers = teachers.filter(teacher =>
                teacher.teacher_subjects?.some(item =>
                    item.subjects?.name?.toLowerCase() ===
                    filters.subject.toLowerCase()
                )
            );
        }

        if (filters.keyword) {
            const keyword = filters.keyword.toLowerCase();

            teachers = teachers.filter(teacher =>
                teacher.profiles?.full_name?.toLowerCase().includes(keyword) ||
                teacher.district?.toLowerCase().includes(keyword) ||
                teacher.teacher_subjects?.some(item =>
                    item.subjects?.name?.toLowerCase().includes(keyword)
                )
            );
        }

        return teachers;
    }

    async function getById(id) {
        const { data, error } = await db()
            .from("teacher_profiles")
            .select(`
                *,
                profiles (
                    id,
                    full_name,
                    whatsapp
                ),
                teacher_subjects (
                    subject_id,
                    subjects (
                        id,
                        name
                    )
                ),
                teacher_schedules (
                    id,
                    day_of_week,
                    start_time,
                    end_time
                )
            `)
            .eq("id", id)
            .single();

        if (error) throw error;

        return data;
    }

    async function getAllForAdmin() {
        const { data, error } = await db()
            .from("teacher_profiles")
            .select(`
                *,
                profiles (
                    id,
                    full_name,
                    whatsapp,
                    email
                ),
                teacher_subjects (
                    subjects (
                        id,
                        name
                    )
                )
            `)
            .order("verified", { ascending: true });

        if (error) throw error;

        return data || [];
    }

    async function updateVerification(id, verified) {
        const { data, error } = await db()
            .from("teacher_profiles")
            .update({ verified: Boolean(verified) })
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function updateProfile(id, payload) {
        const allowed = [
            "education",
            "gender",
            "experience",
            "teaching_method",
            "description",
            "district",
            "fee"
        ];

        const update = {};

        allowed.forEach(key => {
            if (payload[key] !== undefined) {
                update[key] = payload[key];
            }
        });

        if (update.fee !== undefined) {
            update.fee = Number(update.fee);

            if (!Number.isFinite(update.fee) || update.fee < 0) {
                throw new Error("Biaya guru tidak valid.");
            }
        }

        const { data, error } = await db()
            .from("teacher_profiles")
            .update(update)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function updateAccount(id, payload) {
        const allowed = ["full_name", "whatsapp"];
        const update = {};

        allowed.forEach(key => {
            if (payload[key] !== undefined) {
                update[key] = payload[key];
            }
        });

        const { data, error } = await db()
            .from("profiles")
            .update(update)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function getSubjects() {
        const { data, error } = await db()
            .from("subjects")
            .select("*")
            .order("name");

        if (error) throw error;

        return data || [];
    }

    async function saveSubjects(teacherId, subjectIds) {
        const client = db();

        const { error: deleteError } = await client
            .from("teacher_subjects")
            .delete()
            .eq("teacher_id", teacherId);

        if (deleteError) throw deleteError;

        if (!subjectIds.length) return [];

        const rows = subjectIds.map(subjectId => ({
            teacher_id: teacherId,
            subject_id: subjectId
        }));

        const { data, error } = await client
            .from("teacher_subjects")
            .insert(rows)
            .select();

        if (error) throw error;

        return data || [];
    }

    async function addSchedule(teacherId, schedule) {
        const { data, error } = await db()
            .from("teacher_schedules")
            .insert({
                teacher_id: teacherId,
                day_of_week: Number(schedule.day_of_week),
                start_time: schedule.start_time,
                end_time: schedule.end_time
            })
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function updateSchedule(id, payload) {
        const { data, error } = await db()
            .from("teacher_schedules")
            .update({
                day_of_week: Number(payload.day_of_week),
                start_time: payload.start_time,
                end_time: payload.end_time
            })
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
    }

    async function deleteSchedule(id) {
        const { error } = await db()
            .from("teacher_schedules")
            .delete()
            .eq("id", id);

        if (error) throw error;

        return true;
    }

    window.EduvoraTeacherService = {
        getAll,
        getById,
        getAllForAdmin,
        updateVerification,
        updateProfile,
        updateAccount,
        getSubjects,
        saveSubjects,
        addSchedule,
        updateSchedule,
        deleteSchedule
    };
})();
