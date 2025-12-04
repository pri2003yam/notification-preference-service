// Self-contained test that reads seeded IDs from environment
// Run with: CUSTOMER_ID=xxx GROUP_ID=xxx TOPIC_ID=xxx node inline-test.js

const http = require('http');

const userId = process.argv[2] || process.env.CUSTOMER_ID;
const groupId = process.argv[3] || process.env.GROUP_ID;
const topicId = process.argv[4] || process.env.TOPIC_ID;

if (!userId || !groupId || !topicId) {
  console.log('Usage: node inline-test.js <userId> <groupId> <topicId>');
  console.log('Get these IDs from the server startup logs.');
  process.exit(1);
}

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: { 'Content-Type': 'application/json' },
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('\n========================================');
  console.log('  API Integration Tests');
  console.log('========================================');
  console.log(`Using: userId=${userId}`);
  console.log(`       groupId=${groupId}`);
  console.log(`       topicId=${topicId}\n`);

  let passed = 0, failed = 0;

  // TEST 1: Health Check
  console.log('TEST 1: GET /health');
  try {
    const res = await request('GET', '/health');
    console.log(`  ✅ Status: ${res.status} - ${JSON.stringify(res.data)}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 2: Check Permission (Default Deny)
  console.log('\nTEST 2: Check Permission (Default - should be DENIED)');
  try {
    const res = await request('POST', '/notifications/check-permission', { userId, topicId, channel: 'EMAIL' });
    if (res.data.allowed === false) {
      console.log(`  ✅ Correctly denied: ${JSON.stringify(res.data)}`);
      passed++;
    } else {
      console.log(`  ⚠️ Unexpected: ${JSON.stringify(res.data)}`);
      failed++;
    }
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 3: Enable Group Preference
  console.log('\nTEST 3: Enable Group Preference');
  try {
    const res = await request('POST', '/notifications/preferences/group', { userId, groupId, isEnabled: true });
    console.log(`  ✅ Status: ${res.status} - ${JSON.stringify(res.data)}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 4: Enable Topic Channel Preference
  console.log('\nTEST 4: Enable Topic Channel (EMAIL)');
  try {
    const res = await request('POST', '/notifications/preferences/topic', { userId, topicId, channel: 'EMAIL', isEnabled: true });
    console.log(`  ✅ Status: ${res.status} - ${JSON.stringify(res.data)}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 5: Check Permission (Should now be allowed)
  console.log('\nTEST 5: Check Permission (After enable - should be ALLOWED)');
  try {
    const res = await request('POST', '/notifications/check-permission', { userId, topicId, channel: 'EMAIL' });
    if (res.data.allowed === true) {
      console.log(`  ✅ Correctly allowed: ${JSON.stringify(res.data)}`);
      passed++;
    } else {
      console.log(`  ⚠️ Unexpected: ${JSON.stringify(res.data)}`);
      failed++;
    }
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 6: Disable Group (Override)
  console.log('\nTEST 6: Disable Group Preference (Override)');
  try {
    const res = await request('POST', '/notifications/preferences/group', { userId, groupId, isEnabled: false });
    console.log(`  ✅ Status: ${res.status} - ${JSON.stringify(res.data)}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  // TEST 7: Check Permission (Group disabled should block)
  console.log('\nTEST 7: Check Permission (Group override - should be DENIED)');
  try {
    const res = await request('POST', '/notifications/check-permission', { userId, topicId, channel: 'EMAIL' });
    if (res.data.allowed === false) {
      console.log(`  ✅ Correctly denied (group override): ${JSON.stringify(res.data)}`);
      passed++;
    } else {
      console.log(`  ⚠️ Unexpected: ${JSON.stringify(res.data)}`);
      failed++;
    }
  } catch (e) {
    console.log(`  ❌ Failed: ${e.message}`);
    failed++;
  }

  console.log('\n========================================');
  console.log(`  Results: ${passed} passed, ${failed} failed`);
  console.log('========================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(console.error);
