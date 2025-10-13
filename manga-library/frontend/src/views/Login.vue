<template>
  <div class="login-page">
    <div class="overlay"></div>

    <div class="login-card">
      <div class="logo">
        <div class="logo-icon">
          <img src="/images/logo.png" alt="Manga Library Logo" />
        </div>
        <h1>MangaSeek</h1>
      </div>

      <form @submit.prevent="login">
        <input
          v-model="username"
          type="text"
          placeholder="Username or Email"
          class="input"
          required
        />
        <input
          v-model="password"
          type="password"
          placeholder="Password"
          class="input"
          required
        />

        <div class="forgot">
          <a href="#" @click.prevent="goToRegister">Don't have an account? Sign up</a>
        </div>

        <button type="submit" class="btn" :disabled="isLoggingIn">
          {{ isLoggingIn ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>

      <p v-if="error" class="error-message">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const username = ref('');
const password = ref('');
const isLoggingIn = ref(false);
const error = ref('');

const goToRegister = () => {
  router.push('/register');
};

const login = async () => {
  isLoggingIn.value = true;
  error.value = '';

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: username.value, password: password.value }) 
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', username.value);
      router.push('/');
    } else {
      const errData = await response.json();
      error.value = errData.message || 'Invalid username or password';
    }
  } catch (err) {
    error.value = 'Login failed. Check connection.';
    console.error('Login error:', err);
  }

  isLoggingIn.value = false;
};
</script>


<style scoped>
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

/* Dark overlay */
.overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);
}

/* Login card */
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

/* Logo and title */
.logo {
  margin-bottom: 1.5rem;
}

.logo-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 0.5rem;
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

/* Input fields */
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

/* Forgot password */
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

/* Button */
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

.btn:hover:not(:disabled) {
  background-color: #00a87d;
}

.btn:disabled {
  background-color: #666;
  cursor: not-allowed;
}

/* Error message */
.error-message {
  margin-top: 1rem;
  color: #ff6b6b;
  font-size: 0.9rem;
}
</style>