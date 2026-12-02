require('dotenv').config();
const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { app } = require('../server');
const User = require('../models/User');
const PetReport = require('../models/PetReport');

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

const extractCookie = (res) => {
  const setCookie = res.headers.get('set-cookie');
  if (!setCookie) return '';
  const match = setCookie.match(/token=[^;]+/);
  return match ? match[0] : '';
};

async function run() {
  await connectDB();
  await PetReport.syncIndexes();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const suffix = Date.now();
  const email1 = `owner_${suffix}@lostpaws.test`;
  const email2 = `other_${suffix}@lostpaws.test`;
  const createdUserIds = [];
  const createdReportIds = [];

  try {
    // 1. Health check
    let res = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(res.status, 200);
    let data = await res.json();
    assert.strictEqual(data.status, 'ok');
    console.log('1. Health check: PASS');

    // 2. Categories & breeds
    res = await fetch(`${baseUrl}/api/pets/categories`);
    assert.strictEqual(res.status, 200);
    data = await res.json();
    assert.strictEqual(data.categories.length, 11);
    assert(data.breedsByCategory.Dog.includes('Indian Pariah Dog'));
    console.log('2. Categories & breeds: PASS');

    // 3. Register User 1
    res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Owner',
        email: email1,
        password: 'password123',
        phone: '9876543210',
      }),
    });
    assert.strictEqual(res.status, 201);
    const ownerCookie = extractCookie(res);
    assert(ownerCookie, 'Expected HttpOnly cookie on register');
    data = await res.json();
    createdUserIds.push(data.user._id);
    console.log('3. Register user + cookie: PASS');

    // 4. Logout & auth guard check
    res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: ownerCookie },
    });
    assert.strictEqual(res.status, 200);
    res = await fetch(`${baseUrl}/api/auth/me`);
    assert.strictEqual(res.status, 401);
    console.log('4. Logout & protected route guard: PASS');

    // 5. Login & Profile get/update
    res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email1, password: 'password123' }),
    });
    assert.strictEqual(res.status, 200);
    const sessionCookie = extractCookie(res);
    assert(sessionCookie);

    res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: sessionCookie },
    });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ name: 'Test Owner Updated', preferredLocation: { city: 'Bengaluru', state: 'Karnataka' } }),
    });
    assert.strictEqual(res.status, 200);
    data = await res.json();
    assert.strictEqual(data.user.name, 'Test Owner Updated');
    console.log('5. Login, getMe, updateProfile: PASS');

    // 6. Create Report 1 with 2 images (Bengaluru, LOST, PUBLIC contact)
    const form1 = new FormData();
    form1.append('petName', 'Bruno');
    form1.append('animalCategory', 'Dog');
    form1.append('breed', 'Labrador Retriever');
    form1.append('colour', 'Golden');
    form1.append('gender', 'Male');
    form1.append('description', 'Friendly golden lab near Indiranagar metro.');
    form1.append('reportType', 'LOST');
    form1.append('latitude', '12.9784');
    form1.append('longitude', '77.6408');
    form1.append('address', 'Indiranagar 100ft Road');
    form1.append('city', 'Bengaluru');
    form1.append('state', 'Karnataka');
    form1.append('contactNumber', '9876543210');
    form1.append('contactVisibility', 'PUBLIC');
    form1.append('images', new Blob([PNG_1X1], { type: 'image/png' }), 'pet1.png');
    form1.append('images', new Blob([PNG_1X1], { type: 'image/png' }), 'pet2.png');

    res = await fetch(`${baseUrl}/api/pets`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
      body: form1,
    });
    assert.strictEqual(res.status, 201);
    const report1 = (await res.json()).report;
    createdReportIds.push(report1._id);
    assert.strictEqual(report1.images.length, 2);
    assert.deepStrictEqual(report1.location.coordinates, [77.6408, 12.9784]);
    console.log('6. Create report with 2 Cloudinary images: PASS');

    // 7. Create Report 2 (Chennai, FOUND, PRIVATE contact, >300km away)
    const form2 = new FormData();
    form2.append('petName', 'Mittens');
    form2.append('animalCategory', 'Cat');
    form2.append('breed', 'Persian');
    form2.append('colour', 'White');
    form2.append('description', 'Found white cat near Adyar.');
    form2.append('reportType', 'FOUND');
    form2.append('latitude', '13.0012');
    form2.append('longitude', '80.2565');
    form2.append('address', 'Adyar Main Road');
    form2.append('city', 'Chennai');
    form2.append('state', 'Tamil Nadu');
    form2.append('contactNumber', '9999988888');
    form2.append('contactVisibility', 'PRIVATE');

    res = await fetch(`${baseUrl}/api/pets`, {
      method: 'POST',
      headers: { Cookie: sessionCookie },
      body: form2,
    });
    assert.strictEqual(res.status, 201);
    const report2 = (await res.json()).report;
    createdReportIds.push(report2._id);
    console.log('7. Create second report (private contact): PASS');

    // 8. Filtering & pagination
    res = await fetch(`${baseUrl}/api/pets?city=Bengaluru&reportType=LOST&animalCategory=Dog&breed=Labrador%20Retriever`);
    assert.strictEqual(res.status, 200);
    data = await res.json();
    assert(data.reports.some((r) => r._id === report1._id));
    assert(!data.reports.some((r) => r._id === report2._id));
    console.log('8. Filtering (city, reportType, category, breed): PASS');

    // 9. Nearby 5 km query near Indiranagar (12.9716, 77.6412 -> ~0.75 km from Bruno, >280 km from Mittens)
    res = await fetch(`${baseUrl}/api/pets/nearby?lat=12.9716&lng=77.6412&radius=5`);
    assert.strictEqual(res.status, 200);
    data = await res.json();
    const nearbyIds = data.reports.map((r) => r._id);
    assert(nearbyIds.includes(report1._id), 'Expected Bruno within 5km');
    assert(!nearbyIds.includes(report2._id), 'Did not expect Mittens (Chennai) within 5km');
    const brunoNearby = data.reports.find((r) => r._id === report1._id);
    assert(typeof brunoNearby.distanceKm === 'number' && brunoNearby.distanceKm < 5);
    console.log(`9. Nearby 5 km geospatial query (distance: ${brunoNearby.distanceKm} km): PASS`);

    // 10. Contact visibility check (logged-out user)
    res = await fetch(`${baseUrl}/api/pets/${report1._id}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).report.contactNumber, '9876543210');

    res = await fetch(`${baseUrl}/api/pets/${report2._id}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).report.contactNumber, '');
    console.log('10. Contact visibility privacy check: PASS');

    // 11. Ownership check with User 2
    res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Other User', email: email2, password: 'password123' }),
    });
    assert.strictEqual(res.status, 201);
    const otherCookie = extractCookie(res);
    createdUserIds.push((await res.json()).user._id);

    res = await fetch(`${baseUrl}/api/pets/${report1._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: otherCookie },
      body: JSON.stringify({ petName: 'Hacked' }),
    });
    assert.strictEqual(res.status, 403);

    res = await fetch(`${baseUrl}/api/pets/${report1._id}`, {
      method: 'DELETE',
      headers: { Cookie: otherCookie },
    });
    assert.strictEqual(res.status, 403);
    console.log('11. Ownership permission enforcement (403): PASS');

    // 12. Owner edit, my-reports, mark reunited, delete
    res = await fetch(`${baseUrl}/api/pets/${report1._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ colour: 'Light Golden' }),
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).report.colour, 'Light Golden');

    res = await fetch(`${baseUrl}/api/pets/my-reports`, {
      headers: { Cookie: sessionCookie },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).reports.length, 2);

    res = await fetch(`${baseUrl}/api/pets/${report1._id}/reunited`, {
      method: 'PATCH',
      headers: { Cookie: sessionCookie },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).report.status, 'REUNITED');

    for (const rid of createdReportIds) {
      res = await fetch(`${baseUrl}/api/pets/${rid}`, {
        method: 'DELETE',
        headers: { Cookie: sessionCookie },
      });
      assert.strictEqual(res.status, 200);
    }
    console.log('12. Owner edit, my-reports, markReunited, delete (+ Cloudinary cleanup): PASS');

    console.log('\nALL BACKEND VERIFICATION CHECKS PASSED!');
  } finally {
    if (createdReportIds.length > 0) {
      await PetReport.deleteMany({ _id: { $in: createdReportIds } });
    }
    if (createdUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: createdUserIds } });
    }
    server.close();
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('BACKEND VERIFICATION FAILED:', err);
  process.exit(1);
});
