const db = require('../config/db');

exports.mockLogin = async (req, res) => {
  const { role, identifier } = req.body;
  if (!role || !identifier) {
    return res.status(400).json({ message: 'Role and identifier are required' });
  }

  let table = '';
  switch (role) {
    case 'Admin': table = 'Admins'; break;
    case 'Hospital': table = 'Hospitals'; break;
    case 'Doctor': table = 'Doctors'; break;
    case 'DRA': table = 'DRAs'; break;
    default: return res.status(400).json({ message: 'Invalid role' });
  }

  try {
    // Check if identifier is a number (ID) or string (Name)
    const isId = !isNaN(identifier) && !isNaN(parseFloat(identifier));
    const query = isId ? `SELECT * FROM ${table} WHERE id = ?` : `SELECT * FROM ${table} WHERE name = ?`;
    
    const [rows] = await db.query(query, [isId ? parseInt(identifier, 10) : identifier]);

    if (rows.length > 0) {
      res.json({ user: rows[0], role });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.registerEntity = async (req, res) => {
  const { role, name, location, specialization, role_type } = req.body;

  try {
    let result;
    if (role === 'Hospital') {
      [result] = await db.query('INSERT INTO Hospitals (name, location) VALUES (?, ?)', [name, location]);
    } else if (role === 'Doctor') {
      [result] = await db.query('INSERT INTO Doctors (name, specialization) VALUES (?, ?)', [name, specialization]);
    } else if (role === 'DRA') {
      [result] = await db.query('INSERT INTO DRAs (name, role_type) VALUES (?, ?)', [name, role_type]);
    } else {
      return res.status(400).json({ message: 'Invalid role for registration' });
    }

    res.status(201).json({ message: `${role} registered successfully`, id: result.insertId });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getHospitalDashboard = async (req, res) => {
  const hospitalId = req.params.id;

  try {
    // 1. Get active services with Doctor and DRA names
    const [services] = await db.query(`
      SELECT s.id, s.service_name, s.session_date, s.status, p.name as patient_name, d.name as doctor_name, dr.name as dra_name
      FROM ServiceSessions s
      JOIN Patients p ON s.patient_id = p.id
      JOIN Doctors d ON s.doctor_id = d.id
      JOIN DRAs dr ON s.dra_id = dr.id
      WHERE s.hospital_id = ?
    `, [hospitalId]);

    // 2. Get lab reports
    const [labReports] = await db.query(`
      SELECT l.id, p.name as patient_name, l.test_name, l.result_status, l.upload_date
      FROM LabReports l
      JOIN Patients p ON l.patient_id = p.id
      WHERE l.hospital_id = ?
    `, [hospitalId]);

    // 3. Aggregate counts
    const activeServicesCount = services.filter(s => s.status === 'Active').length;
    const patientVolume = new Set(services.map(s => s.patient_name)).size; // approximate patient volume from sessions

    res.json({
      metrics: {
        activeServicesCount,
        patientVolume,
        totalServices: services.length
      },
      services,
      labReports
    });
  } catch (error) {
    console.error('Hospital dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getDRAHistory = async (req, res) => {
  const draId = req.params.id;

  try {
    const [history] = await db.query(`
      SELECT s.id, s.session_date, s.service_name, h.name as hospital_name, h.location, s.status
      FROM ServiceSessions s
      JOIN Hospitals h ON s.hospital_id = h.id
      WHERE s.dra_id = ?
      ORDER BY s.session_date DESC
    `, [draId]);

    res.json({ history });
  } catch (error) {
    console.error('DRA history error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getDoctorSchedule = async (req, res) => {
  const doctorId = req.params.id;

  try {
    // Filter for current day (mocked as any session since dates in seed might be static, but let's just return all for the mock, ordered by date)
    const [schedule] = await db.query(`
      SELECT s.id, s.session_date, s.service_name, p.name as patient_name, p.medical_history, s.status
      FROM ServiceSessions s
      JOIN Patients p ON s.patient_id = p.id
      WHERE s.doctor_id = ?
      ORDER BY s.session_date ASC
    `, [doctorId]);

    res.json({ schedule });
  } catch (error) {
    console.error('Doctor schedule error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
