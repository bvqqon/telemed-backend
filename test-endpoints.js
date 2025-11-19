const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
let patientToken = '';
let doctorToken = '';
let pharmacyToken = '';
let patientId = 0;
let doctorId = 0;
let pharmacyId = 0;

// Функция для задержки между запросами
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function testEndpoints() {
  console.log(' Starting TeleMed Backend Tests\n');

  try {
    // 1. Test Registration
    console.log(' Testing Registration...');
    
    const patientReg = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'patient@test.com',
      password: '123456',
      role: 'patient'
    });
    patientId = patientReg.data.id;
    console.log('  Patient registered:', patientReg.data);

    await delay(100);

    const doctorReg = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'doctor@test.com',
      password: '123456',
      role: 'doctor'
    });
    doctorId = doctorReg.data.id;
    console.log('  Doctor registered:', doctorReg.data);

    await delay(100);

    const pharmacyReg = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'pharmacy@test.com',
      password: '123456',
      role: 'pharmacy'
    });
    pharmacyId = pharmacyReg.data.id;
    console.log('  Pharmacy registered:', pharmacyReg.data);

    // 2. Test Login
    console.log('\n Testing Login...');
    
    await delay(500); // Пауза перед логином

    const patientLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'patient@test.com',
      password: '123456'
    });
    patientToken = patientLogin.data.token;
    console.log('  Patient logged in');

    await delay(500);

    const doctorLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'doctor@test.com',
      password: '123456'
    });
    doctorToken = doctorLogin.data.token;
    console.log('  Doctor logged in');

    await delay(500);

    const pharmacyLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'pharmacy@test.com',
      password: '123456'
    });
    pharmacyToken = pharmacyLogin.data.token;
    console.log('  Pharmacy logged in');

    // 3. Test Profile endpoints
    console.log('\n Testing Profile endpoints...');
    
    const patientProfile = await axios.get(`${BASE_URL}/profile/me`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Patient profile retrieved');

    const updatedProfile = await axios.put(`${BASE_URL}/profile/update`, {
      fullName: 'John Doe Patient',
      age: 30,
      gender: 'male',
      contact: '+1234567890'
    }, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Patient profile updated');

    // 4. Test Access Control
    console.log('\n Testing Access Control...');
    
    await delay(500);
    
    const grantAccess = await axios.post(`${BASE_URL}/access/grant`, {
      targetUserId: doctorId,
      targetUserType: 'doctor'
    }, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Access granted to doctor');

    const accessList = await axios.get(`${BASE_URL}/access/list`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Access list retrieved:', accessList.data.length, 'permissions');

    // 5. Test Medical Records
    console.log('\n Testing Medical Records...');
    
    await delay(500);
    
    const createRecord = await axios.post(`${BASE_URL}/records`, {
      patientId: patientId,
      diagnosis: 'Common Cold',
      notes: 'Patient has symptoms of common cold. Prescribed rest and fluids.'
    }, {
      headers: { Authorization: `Bearer ${doctorToken}` }
    });
    console.log('  Medical record created');

    const getRecords = await axios.get(`${BASE_URL}/records/${patientId}`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Medical records retrieved:', getRecords.data.length, 'records');

    // 6. Test Appointments
    console.log('\n Testing Appointments...');
    
    await delay(500);
    
    const createAppointment = await axios.post(`${BASE_URL}/appointments`, {
      patientId: patientId,
      date: '2024-01-15',
      time: '14:30',
      notes: 'Follow-up consultation'
    }, {
      headers: { Authorization: `Bearer ${doctorToken}` }
    });
    console.log('  Appointment created');

    const getAppointments = await axios.get(`${BASE_URL}/appointments`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Patient appointments retrieved:', getAppointments.data.length, 'appointments');

    const getDoctorAppointments = await axios.get(`${BASE_URL}/appointments`, {
      headers: { Authorization: `Bearer ${doctorToken}` }
    });
    console.log('  Doctor appointments retrieved:', getDoctorAppointments.data.length, 'appointments');

    // 7. Test Audit
    console.log('\n Testing Audit...');
    
    await delay(500);
    
    const auditLog = await axios.post(`${BASE_URL}/audit`, {
      action: 'test_action'
    }, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Audit log created');

    const getUserAudit = await axios.get(`${BASE_URL}/audit/user/${patientId}`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  User audit logs retrieved');

    // 8. Test Access Revocation
    console.log('\n  Testing Access Revocation...');
    
    await delay(500);
    
    const revokeAccess = await axios.post(`${BASE_URL}/access/revoke`, {
      targetUserId: doctorId
    }, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    console.log('  Access revoked from doctor');

    console.log('\n All tests completed successfully!');

  } catch (error) {
    console.error(' Test failed:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('Status:', error.response.status);
      console.error('URL:', error.config?.url);
    }
  }
}

testEndpoints();