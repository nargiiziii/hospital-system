import express from 'express';
import { login, register, getMe } from '../controllers/authController.js';
import { getPatients, getPatientById, createPatient, updatePatient, deletePatient, getPatientStats } from '../controllers/patientsController.js';
import { getRecordsByPatient, getRecordById, createRecord, updateRecord, deleteRecord } from '../controllers/recordsController.js';
import { getTreatmentsByPatient, createTreatment, updateTreatmentStatus, deleteTreatment } from '../controllers/treatmentsController.js';
import { getDashboardStats, getDoctors } from '../controllers/dashboardController.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Auth routes
router.post('/auth/login', login);
router.post('/auth/register', authMiddleware, roleMiddleware('admin'), register);
router.get('/auth/me', authMiddleware, getMe);

// Dashboard
router.get('/dashboard', authMiddleware, getDashboardStats);
router.get('/doctors', authMiddleware, getDoctors);

// Patients routes
router.get('/patients', authMiddleware, getPatients);
router.get('/patients/:id', authMiddleware, getPatientById);
router.get('/patients/:id/stats', authMiddleware, getPatientStats);
router.post('/patients', authMiddleware, roleMiddleware('admin', 'registrar', 'doctor'), createPatient);
router.put('/patients/:id', authMiddleware, roleMiddleware('admin', 'registrar', 'doctor'), updatePatient);
router.delete('/patients/:id', authMiddleware, roleMiddleware('admin'), deletePatient);

// Medical records
router.get('/patients/:patientId/records', authMiddleware, getRecordsByPatient);
router.get('/records/:id', authMiddleware, getRecordById);
router.post('/records', authMiddleware, roleMiddleware('admin', 'doctor'), createRecord);
router.put('/records/:id', authMiddleware, roleMiddleware('admin', 'doctor'), updateRecord);
router.delete('/records/:id', authMiddleware, roleMiddleware('admin'), deleteRecord);

// Treatments
router.get('/patients/:patientId/treatments', authMiddleware, getTreatmentsByPatient);
router.post('/treatments', authMiddleware, roleMiddleware('admin', 'doctor'), createTreatment);
router.patch('/treatments/:id/status', authMiddleware, updateTreatmentStatus);
router.delete('/treatments/:id', authMiddleware, roleMiddleware('admin', 'doctor'), deleteTreatment);

export default router;
