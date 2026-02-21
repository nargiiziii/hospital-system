import pool from '../db/pool.js';

// GET /api/patients/:patientId/treatments
export const getTreatmentsByPatient = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, mr.diagnosis, mr.visit_date 
       FROM treatments t
       LEFT JOIN medical_records mr ON mr.id = t.medical_record_id
       WHERE t.patient_id = $1
       ORDER BY t.created_at DESC`,
      [req.params.patientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// POST /api/treatments
export const createTreatment = async (req, res) => {
  const { medical_record_id, patient_id, treatment_type, name, dosage, frequency, duration, start_date, end_date, notes } = req.body;

  if (!medical_record_id || !patient_id || !treatment_type || !name) {
    return res.status(400).json({ message: 'Обязательные поля не заполнены' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO treatments (medical_record_id, patient_id, treatment_type, name, dosage, frequency, duration, start_date, end_date, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [medical_record_id, patient_id, treatment_type, name, dosage, frequency, duration, start_date, end_date, notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

// PUT /api/treatments/:id/status
export const updateTreatmentStatus = async (req, res) => {
  const { status } = req.body;
  if (!['active', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Неверный статус' });
  }

  try {
    const result = await pool.query(
      'UPDATE treatments SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Назначение не найдено' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// DELETE /api/treatments/:id
export const deleteTreatment = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM treatments WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: 'Назначение не найдено' });
    res.json({ message: 'Назначение удалено' });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
