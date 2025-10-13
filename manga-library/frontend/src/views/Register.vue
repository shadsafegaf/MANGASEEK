<template>
  <div class="login-page">
    <div class="overlay"></div>
    <div class="login-card">
      <div class="logo">
        <div class="logo-icon">
          <img src="/images/logo.png" alt="Manga Library Logo" />
        </div>
        <h1>Sign Up - MangaSeek</h1>
      </div>
      <form @submit.prevent="register">
        <input v-model="username" type="text" placeholder="Username" class="input" required />
        <input v-model="email" type="email" placeholder="Email" class="input" required />  <!-- added -->
        <input v-model="password" type="password" placeholder="Password" class="input" required />
        <input v-model="confirmPassword" type="password" placeholder="Confirm Password" class="input" required />
        <div class="forgot">
          <a href="#" @click.prevent="goToLogin">Already have an account? Sign in</a>
        </div>
        <button type="submit" class="btn">Sign Up</button>
        <p v-if="error" class="error-message">{{ error }}</p>  <!-- added error display -->
        <p v-if="success" class="success-message">{{ success }}</p> <!-- success message -->
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const username = ref('');
const email = ref('');  // added
const password = ref('');
const confirmPassword = ref('');
const error = ref('');
const success = ref('');

const goToLogin = () => {
  router.push('/login');
};

const register = async () => {
  error.value = '';
  success.value = '';

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        email: email.value,
        password: password.value
      })
    });

    if (response.ok) {
      const data = await response.json();
      success.value = data.message || 'Registration successful!';
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } else {
      const errData = await response.json();
      error.value = errData.message || 'Registration failed';
    }
  } catch (err) {
    error.value = 'Registration failed. Check connection.';
    console.error('Register error:', err);
  }
};
</script>

<style>
/* Copy the same styles from Login.vue */
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: "Segoe UI", sans-serif;
}

.login-page {
  position: relative;
  height: 100vh;
  background-image: url('@/assets/bookshelf-bg.jpg');
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: "Segoe UI", sans-serif;
}

.overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);
}

.login-card {
  position: relative;
  z-index: 1;
  background-color: rgba(20, 20, 20, 0.9);
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.4);
  width: 90%;
  max-width: 350px;
  color: white;
  text-align: center;
}

.logo {
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.logo-icon {
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.logo-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
} 

.logo h1 {
  font-size: 1.8rem;
  font-weight: 600;
}

.input {
  width: 70%;
  padding: 0.6rem 1rem;
  margin-bottom: 1rem;
  border: 1px solid #333;
  border-radius: 5px;
  background-color: #222;
  color: white;
}

.input:focus {
  outline: none;
  border-color: #00c896;
}

.forgot {
  text-align: center;
  margin-bottom: 1.2rem;
  font-size: 0.9rem;
}

.forgot a {
  color: #00c896;
  font-weight: bold;
  margin-left: 5px;
  text-decoration: none;
}

.forgot a:hover {
  text-decoration: underline;
}

.btn {
  width: 100%;
  background-color: #00c896;
  border: none;
  color: white;
  padding: 0.7rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background 0.2s ease-in-out;
}

.btn:hover {
  background-color: #00a87d;
}
</style>