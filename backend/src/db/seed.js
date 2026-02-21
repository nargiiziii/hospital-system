import pool from './pool.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDB() {
  const client = await pool.connect();
  try {
    // Read and execute schema
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    console.log('✅ Schema created');

    // Seed admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    await client.query(`
      INSERT INTO users (name, email, password, role) 
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
    `, ['System Administrator', 'admin@hospital.com', adminPassword, 'admin']);

    // Seed doctor user
    const doctorPassword = await bcrypt.hash('doctor123', 10);
    const doctorUser = await client.query(`
      INSERT INTO users (name, email, password, role) 
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, ['Dr. John Smith', 'john.smith@hospital.com', doctorPassword, 'doctor']);

    // Seed doctor profile
    await client.query(`
      INSERT INTO doctors (user_id, first_name, last_name, middle_name, specialization, phone, cabinet)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT DO NOTHING
    `, [
      doctorUser.rows[0]?.id,
      'John',
      'Smith',
      'Michael',
      'General Practitioner',
      '+1-555-111-2233',
      '101'
    ]);

    // Seed registrar
    const regPassword = await bcrypt.hash('reg123', 10);
    await client.query(`
      INSERT INTO users (name, email, password, role) 
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
    `, ['Anna Peterson', 'anna.peterson@hospital.com', regPassword, 'registrar']);

    // Seed sample patients
    const patients = [
      ['Alexander', 'Johnson', 'Peter', '1985-03-15', 'male', '+1-555-123-4567', 'alex.johnson@mail.com', '123 Main St, New York', '1000000000000001', 'AB1234567', 'A+', null, 'Emily Johnson', '+1-555-765-4321'],
      ['Maria', 'Williams', 'Anne', '1992-07-22', 'female', '+1-555-234-5678', 'maria.williams@mail.com', '45 Park Ave, New York', '1000000000000002', 'CD2345678', 'B-', 'Penicillin', 'David Williams', '+1-555-876-5432'],
      ['Michael', 'Brown', 'James', '1978-11-30', 'male', '+1-555-345-6789', null, '78 Liberty St, New York', '1000000000000003', 'EF3456789', 'O+', null, null, null],
      ['Emily', 'Davis', 'Grace', '2000-01-10', 'female', '+1-555-456-7890', 'emily.davis@mail.com', '12 Broadway, New York', '1000000000000004', 'GH4567890', 'AB+', 'Aspirin', 'Andrew Davis', '+1-555-987-6543'],
      ['Daniel', 'Miller', 'Thomas', '1965-05-18', 'male', '+1-555-567-8901', null, '90 Madison Ave, New York', '1000000000000005', 'IJ5678901', 'A-', null, 'Natalie Miller', '+1-555-098-7654'],
    ];

    for (const p of patients) {
      const result = await client.query(`
        INSERT INTO patients (
          first_name, last_name, middle_name, date_of_birth, gender, 
          phone, email, address, policy_number, passport_number, 
          blood_type, allergies, emergency_contact_name, emergency_contact_phone
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        ON CONFLICT (policy_number) DO UPDATE 
        SET first_name = EXCLUDED.first_name
        RETURNING id
      `, p);

      // Add medical record for first patient
      if (p[0] === 'Alexander') {
        const recResult = await client.query(`
          INSERT INTO medical_records (
            patient_id, doctor_id, visit_date, 
            chief_complaint, diagnosis, icd_code, examination_notes
          )
          VALUES ($1, 1, NOW() - INTERVAL '30 days', $2, $3, $4, $5)
          RETURNING id
        `, [
          result.rows[0].id,
          'Headache and high blood pressure',
          'Essential hypertension stage 1',
          'I10',
          'BP 150/90 mmHg, pulse 78 bpm. Heart sounds slightly muffled.'
        ]);

        await client.query(`
          INSERT INTO treatments (
            medical_record_id, patient_id, treatment_type, 
            name, dosage, frequency, duration, 
            start_date, end_date, status
          )
          VALUES (
            $1, $2, 'medication', 
            'Losartan', '50 mg', 'Once daily', '30 days',
            CURRENT_DATE - 30, CURRENT_DATE, 'completed'
          )
        `, [recResult.rows[0].id, result.rows[0].id]);
      }
    }

    console.log('Seed data inserted');
    console.log('\nTest Accounts:');
    console.log('  Admin:      admin@hospital.com        / admin123');
    console.log('  Doctor:     john.smith@hospital.com   / doctor123');
    console.log('  Registrar:  anna.peterson@hospital.com / reg123');
  } catch (err) {
    console.error('❌ DB init error:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

initDB();