import axios from 'axios';

async function testLogin() {
    try {
        const response = await axios.post('https://8qvsrh46.ap-southeast.insforge.app/functions/v1/auth-login', {
            email: 'koradiasagar007@gmail.com',
            password: '123456'
        });
        console.log("Login success:", response.data);
    } catch (error) {
        console.error("Login error:", error.response ? error.response.data : error.message);
    }
}

testLogin();
