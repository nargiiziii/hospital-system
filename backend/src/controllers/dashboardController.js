import pool from '../db/pool.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [patients, records, treatments, recentPatients, recentRecords] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM patients'),
      pool.query('SELECT COUNT(*) FROM medical_records'),
      pool.query("SELECT COUNT(*) FROM treatments WHERE status = 'active'"),
      pool.query('SELECT id, first_name, last_name, date_of_birth, gender, created_at FROM patients ORDER BY created_at DESC LIMIT 5'),
      pool.query(`
        SELECT mr.id, mr.diagnosis, mr.visit_date, 
          p.first_name || ' ' || p.last_name AS patient_name
        FROM medical_records mr
        JOIN patients p ON p.id = mr.patient_id
        ORDER BY mr.visit_date DESC LIMIT 5
      `),
    ]);

    res.json({
      stats: {
        totalPatients: parseInt(patients.rows[0].count),
        totalRecords: parseInt(records.rows[0].count),
        activeTreatments: parseInt(treatments.rows[0].count),
      },
      recentPatients: recentPatients.rows,
      recentRecords: recentRecords.rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

export const getDoctors = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM doctors ORDER BY last_name, first_name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
