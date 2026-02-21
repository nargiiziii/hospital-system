import pool from '../db/pool.js';

// GET /api/patients
export const getPatients = async (req, res) => {
  const { page = 1, limit = 10, search = '', gender, blood_type } = req.query;
  const offset = (page - 1) * limit;

  try {
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIdx = 1;

    if (search) {
      whereClause += ` AND (
        last_name ILIKE $${paramIdx} OR 
        first_name ILIKE $${paramIdx} OR 
        middle_name ILIKE $${paramIdx} OR 
        policy_number ILIKE $${paramIdx} OR
        phone ILIKE $${paramIdx}
      )`;
      params.push(`%${search}%`);
      paramIdx++;
    }

    if (gender) {
      whereClause += ` AND gender = $${paramIdx}`;
      params.push(gender);
      paramIdx++;
    }

    if (blood_type) {
      whereClause += ` AND blood_type = $${paramIdx}`;
      params.push(blood_type);
      paramIdx++;
    }

    const countResult = await pool.query(`SELECT COUNT(*) FROM patients ${whereClause}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT id, first_name, last_name, middle_name, date_of_birth, gender, phone, email, policy_number, blood_type, created_at
       FROM patients ${whereClause} 
       ORDER BY last_name, first_name
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      params
    );

    res.json({
      patients: result.rows,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

// GET /api/patients/:id
export const getPatientById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM patients WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: 'Пациент не найден' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// POST /api/patients
export const createPatient = async (req, res) => {
  const {
    first_name, last_name, middle_name, date_of_birth, gender,
    phone, email, address, policy_number, passport_number,
    blood_type, allergies, emergency_contact_name, emergency_contact_phone
  } = req.body;

  if (!first_name || !last_name || !date_of_birth || !gender) {
    return res.status(400).json({ message: 'Имя, фамилия, дата рождения и пол обязательны' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO patients (first_name, last_name, middle_name, date_of_birth, gender, phone, email, address, policy_number, passport_number, blood_type, allergies, emergency_contact_name, emergency_contact_phone)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [first_name, last_name, middle_name, date_of_birth, gender, phone, email, address, policy_number, passport_number, blood_type, allergies, emergency_contact_name, emergency_contact_phone]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Пациент с таким номером полиса уже существует' });
    }
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

// PUT /api/patients/:id
export const updatePatient = async (req, res) => {
  const {
    first_name, last_name, middle_name, date_of_birth, gender,
    phone, email, address, policy_number, passport_number,
    blood_type, allergies, emergency_contact_name, emergency_contact_phone
  } = req.body;

  try {
    const result = await pool.query(
      `UPDATE patients SET 
        first_name=$1, last_name=$2, middle_name=$3, date_of_birth=$4, gender=$5,
        phone=$6, email=$7, address=$8, policy_number=$9, passport_number=$10,
        blood_type=$11, allergies=$12, emergency_contact_name=$13, emergency_contact_phone=$14,
        updated_at=NOW()
       WHERE id=$15 RETURNING *`,
      [first_name, last_name, middle_name, date_of_birth, gender, phone, email, address, policy_number, passport_number, blood_type, allergies, emergency_contact_name, emergency_contact_phone, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Пациент не найден' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера', error: err.message });
  }
};

// DELETE /api/patients/:id
export const deletePatient = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM patients WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: 'Пациент не найден' });
    res.json({ message: 'Пациент удалён' });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// GET /api/patients/:id/stats
export const getPatientStats = async (req, res) => {
  try {
    const records = await pool.query('SELECT COUNT(*) FROM medical_records WHERE patient_id = $1', [req.params.id]);
    const treatments = await pool.query('SELECT COUNT(*) FROM treatments WHERE patient_id = $1', [req.params.id]);
    const lastVisit = await pool.query(
      'SELECT visit_date FROM medical_records WHERE patient_id = $1 ORDER BY visit_date DESC LIMIT 1',
      [req.params.id]
    );
    res.json({
      totalRecords: parseInt(records.rows[0].count),
      totalTreatments: parseInt(treatments.rows[0].count),
      lastVisit: lastVisit.rows[0]?.visit_date || null,
    });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
