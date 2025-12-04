import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function test() {
  console.log('Testing endpoint...');
  try {
    const response = await axios.post(
      `${BASE_URL}/notifications/check-permission`,
      {
        userId: 'dca2315f-711a-4c21-846f-811143acc029',
        topicId: 'e5118c89-73f4-4472-a81b-2724242b2266',
        channel: 'EMAIL',
      },
      { timeout: 5000 }
    );
    console.log('✅ Success:', response.data);
  } catch (error: any) {
    console.log('❌ Error:', error.response?.data || error.message);
    console.log('Status:', error.response?.status);
  }
}

test();
