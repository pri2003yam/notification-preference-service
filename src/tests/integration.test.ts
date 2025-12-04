import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

interface TestResult {
  name: string;
  passed: boolean;
  response?: any;
  error?: string;
}

const results: TestResult[] = [];

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('🧪 Starting API Integration Tests...\n');

  // First, check if server is reachable with retries
  let connected = false;
  for (let i = 0; i < 5; i++) {
    try {
      await axios.get(`${BASE_URL}/`);
      connected = true;
      break;
    } catch (error: any) {
      if (i < 4) {
        console.log(`   Retry ${i + 1}/4: Waiting for server...`);
        await delay(1000);
      }
    }
  }

  if (!connected) {
    console.error('❌ Cannot connect to server at', BASE_URL);
    console.error('   Please ensure the server is running: npm run dev');
    process.exit(1);
  }

  console.log('✅ Connected to server\n');

  // Test data from seeding
  const customerId = '0b6792aa-f887-4545-9b42-1d268481d4cb';
  const topicId = '34bdad88-f783-4216-bf5e-c9f4554b7117';
  const groupId = '1f677792-51b1-4148-a8f6-5202157835d5';

  // Test 1: Check Permission (Default - should be blocked)
  try {
    const response = await axios.post(`${BASE_URL}/notifications/check-permission`, {
      userId: customerId,
      topicId: topicId,
      channel: 'EMAIL',
    });
    results.push({
      name: 'Check Permission (Default Block)',
      passed: response.data.allowed === false,
      response: response.data,
    });
    console.log('✅ Test 1: Check Permission (Default Block)');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Check Permission (Default Block)',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 1 Failed:', error.response?.data || error.message, '\n');
  }

  // Test 2: Enable Group Preference
  try {
    const response = await axios.post(`${BASE_URL}/notifications/preferences/group`, {
      userId: customerId,
      groupId: groupId,
      isEnabled: true,
    });
    results.push({
      name: 'Enable Group Preference',
      passed: response.data.isEnabled === true,
      response: response.data,
    });
    console.log('✅ Test 2: Enable Group Preference');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Enable Group Preference',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 2 Failed:', error.message, '\n');
  }

  await delay(500);

  // Test 3: Enable Topic Channel Preference
  try {
    const response = await axios.post(`${BASE_URL}/notifications/preferences/topic`, {
      userId: customerId,
      topicId: topicId,
      channel: 'EMAIL',
      isEnabled: true,
    });
    results.push({
      name: 'Enable Topic Channel Preference',
      passed: response.data.isEnabled === true,
      response: response.data,
    });
    console.log('✅ Test 3: Enable Topic Channel Preference');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Enable Topic Channel Preference',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 3 Failed:', error.message, '\n');
  }

  await delay(500);

  // Test 4: Check Permission (Should now be allowed)
  try {
    const response = await axios.post(`${BASE_URL}/notifications/check-permission`, {
      userId: customerId,
      topicId: topicId,
      channel: 'EMAIL',
    });
    results.push({
      name: 'Check Permission (After Enabling)',
      passed: response.data.allowed === true,
      response: response.data,
    });
    console.log('✅ Test 4: Check Permission (After Enabling)');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Check Permission (After Enabling)',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 4 Failed:', error.message, '\n');
  }

  // Test 5: Disable Group (Should override and block)
  try {
    const response = await axios.post(`${BASE_URL}/notifications/preferences/group`, {
      userId: customerId,
      groupId: groupId,
      isEnabled: false,
    });
    results.push({
      name: 'Disable Group Preference',
      passed: response.data.isEnabled === false,
      response: response.data,
    });
    console.log('✅ Test 5: Disable Group Preference');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Disable Group Preference',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 5 Failed:', error.message, '\n');
  }

  await delay(500);

  // Test 6: Check Permission (Group disabled - should block despite topic enabled)
  try {
    const response = await axios.post(`${BASE_URL}/notifications/check-permission`, {
      userId: customerId,
      topicId: topicId,
      channel: 'EMAIL',
    });
    results.push({
      name: 'Check Permission (Group Override)',
      passed: response.data.allowed === false,
      response: response.data,
    });
    console.log('✅ Test 6: Check Permission (Group Override - Should Block)');
    console.log(`   Response: ${JSON.stringify(response.data)}\n`);
  } catch (error: any) {
    results.push({
      name: 'Check Permission (Group Override)',
      passed: false,
      error: error.message,
    });
    console.log('❌ Test 6 Failed:', error.message, '\n');
  }

  // Summary
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  console.log('📊 Test Summary:');
  console.log(`   Total Tests: ${total}`);
  console.log(`   Passed: ${passed}`);
  console.log(`   Failed: ${total - passed}`);
  console.log(`   Success Rate: ${((passed / total) * 100).toFixed(2)}%`);

  if (passed === total) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed');
    process.exit(1);
  }
}

runTests();
