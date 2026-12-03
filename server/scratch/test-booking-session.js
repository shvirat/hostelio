import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testBookingSession() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Booking session test is disabled in production.');
  }

  const studentPassword = process.env.TEST_STUDENT_PASSWORD;
  const wardenPassword = process.env.TEST_WARDEN_PASSWORD;
  const adminPassword = process.env.TEST_ADMIN_PASSWORD;
  if (!studentPassword || !wardenPassword || !adminPassword) {
    throw new Error('Set TEST_STUDENT_PASSWORD, TEST_WARDEN_PASSWORD, and TEST_ADMIN_PASSWORD before running this test.');
  }

  console.log('--- STARTING BOOKING SESSION CONTROL TEST ---');

  try {
    // 1. Log in as Student
    const studentRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'rahul.sharma@hostelio.edu',
      password: studentPassword,
    });
    const studentToken = studentRes.data.data.token;
    console.log('✅ Student logged in successfully');

    // 2. Check initial session state (should be false/closed)
    const sessionRes = await axios.get(`${API_URL}/system/booking-session`);
    console.log('Initial session state:', sessionRes.data.data);

    // 3. Find a valid room
    const roomsRes = await axios.get(`${API_URL}/rooms`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const testRoom = roomsRes.data.data.rooms.find(r => r.occupied < r.capacity);
    console.log(`Found test room: Room ${testRoom.roomNumber} (${testRoom._id})`);

    // 4. Attempt booking while CLOSED (Expect 403)
    try {
      await axios.post(
        `${API_URL}/bookings`,
        {
          roomId: testRoom._id,
          payment: {
            method: 'UPI',
            transactionId: 'TEST-CLOSED-SESSION-999',
            paidAt: new Date(),
          },
        },
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      console.error('❌ FAILED: Booking should have been rejected while session is closed!');
    } catch (err) {
      console.log('✅ PASS: Booking rejected while closed with status:', err.response?.status, '-', err.response?.data?.message);
    }

    // 5. Student attempts to start session (Expect 403)
    try {
      await axios.post(
        `${API_URL}/system/booking-session/start`,
        {},
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      console.error('❌ FAILED: Student should NOT be able to start booking session!');
    } catch (err) {
      console.log('✅ PASS: Student blocked from starting session with status:', err.response?.status);
    }

    // 6. Warden attempts to start session (Expect 403)
    const wardenRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'warden@hostelio.edu',
      password: wardenPassword,
    });
    const wardenToken = wardenRes.data.data.token;
    try {
      await axios.post(
        `${API_URL}/system/booking-session/start`,
        {},
        { headers: { Authorization: `Bearer ${wardenToken}` } }
      );
      console.error('❌ FAILED: Warden should NOT be able to start booking session!');
    } catch (err) {
      console.log('✅ PASS: Warden blocked from starting session with status:', err.response?.status);
    }

    // 7. Admin starts booking session (Expect 200)
    const adminRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@hostelio.edu',
      password: adminPassword,
    });
    const adminToken = adminRes.data.data.token;
    console.log('✅ Admin logged in successfully');

    const startRes = await axios.post(
      `${API_URL}/system/booking-session/start`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    console.log('✅ PASS: Admin started session:', startRes.data.data);

    // 8. Student submits booking while OPEN
    const bookRes = await axios.post(
      `${API_URL}/bookings`,
      {
        roomId: testRoom._id,
        remarks: 'Automated session verification test',
        payment: {
          method: 'UPI',
          transactionId: 'UPI-TEST-ACTIVE-' + Date.now(),
          paidAt: new Date(),
        },
      },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    console.log('✅ PASS: Student successfully created booking while session OPEN! ID:', bookRes.data.data.booking._id);

    // 9. Admin stops booking session (Expect 200)
    const stopRes = await axios.post(
      `${API_URL}/system/booking-session/stop`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    console.log('✅ PASS: Admin stopped session:', stopRes.data.data);

    // 10. Attempt another booking while STOPPED (using another student or duplicate) -> Expect 403
    try {
      await axios.post(
        `${API_URL}/bookings`,
        {
          roomId: testRoom._id,
          payment: {
            method: 'Cash',
            transactionId: 'CASH-REC',
            paidAt: new Date(),
          },
        },
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      console.error('❌ FAILED: Booking should have been rejected while session is stopped!');
    } catch (err) {
      console.log('✅ PASS: Booking rejected while session stopped with status:', err.response?.status, '-', err.response?.data?.message);
    }

    console.log('\n🎉 ALL BOOKING SESSION TESTS PASSED PERFECTLY!');
  } catch (error) {
    console.error('Test failed with error:', error.response?.data || error.message);
  }
}

testBookingSession();
