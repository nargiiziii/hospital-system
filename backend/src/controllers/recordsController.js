import pool from '../db/pool.js';

// GET /api/patients/:patientId/records
export const getRecordsByPatient = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT mr.*, 
        d.first_name || ' ' || d.last_name AS doctor_name,
        d.specialization
       FROM medical_records mr
       LEFT JOIN doctors d ON d.id = mr.doctor_id
       WHERE mr.patient_id = $1
       ORDER BY mr.visit_date DESC`,
      [req.params.patientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// GET /api/records/:id
export const getRecordById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT mr.*, 
        d.first_name || ' ' || d.last_name AS doctor_name,
        d.specialization,
        p.first_name || ' ' || p.last_name AS patient_name
       FROM medical_records mr
       LEFT JOIN doctors d ON d.id = mr.doctor_id
       LEFT JOIN patients p ON p.id = mr.patient_id
       WHERE mr.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Запись не найдена' });

    const treatments = await pool.query(
      'SELECT * FROM treatments WHERE medical_record_id = $1 ORDER BY created_at',
      [req.params.id]
    );
    res.json({ ...result.rows[0], treatments: treatments.rows });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// POST /api/records
export const createRecord = async (req, res) => {
  const { patient_id, doctor_id, visit_date, chief_complaint, diagnosis, icd_code, examination_notes } = req.body;

  if (!patient_id || !diagnosis) {
    return res.status(400).json({ message: 'Пациент и диагноз обязательны' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO medical_records (patient_id, doctor_id, visit_date, chief_complaint, diagnosis, icd_code, examination_notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [patient_id, doctor_id, visit_date || new Date(), chief_complaint, diagnosis, icd_code, examination_notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

// PUT /api/records/:id
export const updateRecord = async (req, res) => {
  const { doctor_id, visit_date, chief_complaint, diagnosis, icd_code, examination_notes } = req.body;

  try {
    const result = await pool.query(
      `UPDATE medical_records SET doctor_id=$1, visit_date=$2, chief_complaint=$3, diagnosis=$4, icd_code=$5, examination_notes=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [doctor_id, visit_date, chief_complaint, diagnosis, icd_code, examination_notes, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Запись не найдена' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// DELETE /api/records/:id
export const deleteRecord = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM medical_records WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: 'Запись не найдена' });
    res.json({ message: 'Запись удалена' });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
