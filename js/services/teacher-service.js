
/* ==========================================
   EDUVORA - TEACHER SERVICE
========================================== */

(() => {
    "use strict";

    const db = () => window.supabaseClient;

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

        if (filters.minFee !== undefined) {
            query = query.gte("fee", filters.minFee);
        }

        if (filters.maxFee !== undefined) {
            query = query.lte("fee", filters.maxFee);
        }

        const { data, error } = await query.order("fee");

        if (error) throw error;

        let result = data || [];

        if (filters.subject) {
            result = result.filter(teacher =>
                teacher.teacher_subjects?.some(item =>
                    item.subjects?.name === filters.subject
                )
            );
        }

        return result;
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
                    whatsapp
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
            .update({ verified })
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

        const { data, error } = await db()
            .from("teacher_profiles")
            .update(update)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        return data;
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
        addSchedule,
        deleteSchedule
    };
})();
