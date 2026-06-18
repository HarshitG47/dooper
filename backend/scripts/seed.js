const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function seed() {
  const isCloudRun = !!process.env.DB_SOCKET_PATH;

  const connConfig = isCloudRun
    ? {
        socketPath: process.env.DB_SOCKET_PATH,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
      };

  const connection = await mysql.createConnection(connConfig);

  try {
    const dbName = process.env.DB_NAME || 'dooper_shiftsync';
    console.log(`Creating database "${dbName}" if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.query(`USE \`${dbName}\`;`);

    console.log('Creating tables...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Hospitals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Doctors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        specialization VARCHAR(255) NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS DRAs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role_type ENUM('Nurse', 'Paramedic') NOT NULL
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Patients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INT,
        medical_history TEXT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS ServiceSessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        hospital_id INT,
        doctor_id INT,
        dra_id INT,
        patient_id INT,
        service_name VARCHAR(255),
        session_date DATETIME,
        status VARCHAR(50),
        FOREIGN KEY (hospital_id) REFERENCES Hospitals(id),
        FOREIGN KEY (doctor_id) REFERENCES Doctors(id),
        FOREIGN KEY (dra_id) REFERENCES DRAs(id),
        FOREIGN KEY (patient_id) REFERENCES Patients(id)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS LabReports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT,
        hospital_id INT,
        test_name VARCHAR(255),
        result_status ENUM('Normal', 'Abnormal'),
        upload_date DATETIME,
        FOREIGN KEY (patient_id) REFERENCES Patients(id),
        FOREIGN KEY (hospital_id) REFERENCES Hospitals(id)
      );
    `);

    // Check if data already exists — skip seeding if so
    const [[{ count }]] = await connection.query('SELECT COUNT(*) as count FROM Admins');
    if (parseInt(count) > 0) {
      console.log('Data already exists — skipping seed to prevent duplicates.');
      return;
    }

    console.log('Seeding mock data...');

    await connection.query(`INSERT INTO Admins (name) VALUES ('SuperAdmin')`);

    await connection.query(`
      INSERT INTO Hospitals (name, location) VALUES 
      ('City Central Hospital', 'Downtown'),
      ('Mercy General', 'Uptown')
    `);

    await connection.query(`
      INSERT INTO Doctors (name, specialization) VALUES 
      ('Dr. Smith', 'Cardiology'),
      ('Dr. Jones', 'Neurology'),
      ('Dr. Lee', 'Pediatrics'),
      ('Dr. Patel', 'Orthopedics')
    `);

    await connection.query(`
      INSERT INTO DRAs (name, role_type) VALUES 
      ('Alice', 'Nurse'),
      ('Bob', 'Paramedic'),
      ('Charlie', 'Nurse'),
      ('Diana', 'Paramedic')
    `);

    await connection.query(`
      INSERT INTO Patients (name, age, medical_history) VALUES 
      ('John Doe', 45, 'Hypertension'),
      ('Jane Smith', 32, 'None'),
      ('Emily Chen', 28, 'Asthma'),
      ('Michael Brown', 55, 'Diabetes Type 2'),
      ('Sarah Davis', 60, 'Arthritis')
    `);

    await connection.query(`
      INSERT INTO ServiceSessions (hospital_id, doctor_id, dra_id, patient_id, service_name, session_date, status) VALUES 
      (1, 1, 1, 1, 'Cardiac Follow-up',   NOW(),                  'Active'),
      (1, 2, 2, 2, 'Neurology Consult',   DATE_ADD(NOW(), INTERVAL 1 HOUR), 'Scheduled'),
      (2, 3, 3, 3, 'Pediatric Checkup',   DATE_ADD(NOW(), INTERVAL 2 HOUR), 'Scheduled'),
      (2, 4, 4, 4, 'Orthopedic Surgery',  DATE_ADD(NOW(), INTERVAL 3 HOUR), 'Active'),
      (1, 1, 2, 5, 'ECG Test',            DATE_ADD(NOW(), INTERVAL 4 HOUR), 'Scheduled'),
      (1, 2, 1, 1, 'MRI Scan',            DATE_ADD(NOW(), INTERVAL 5 HOUR), 'Scheduled'),
      (2, 3, 4, 2, 'Vaccination',         DATE_SUB(NOW(), INTERVAL 2 HOUR), 'Completed'),
      (2, 4, 3, 3, 'Fracture Review',     DATE_SUB(NOW(), INTERVAL 4 HOUR), 'Completed')
    `);

    await connection.query(`
      INSERT INTO LabReports (patient_id, hospital_id, test_name, result_status, upload_date) VALUES 
      (1, 1, 'Lipid Panel',    'Abnormal', DATE_SUB(NOW(), INTERVAL 1 DAY)),
      (2, 1, 'Brain MRI',      'Normal',   DATE_SUB(NOW(), INTERVAL 1 DAY)),
      (3, 2, 'Allergy Panel',  'Abnormal', DATE_SUB(NOW(), INTERVAL 2 DAY)),
      (4, 2, 'Blood Sugar',    'Abnormal', DATE_SUB(NOW(), INTERVAL 2 DAY))
    `);

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
