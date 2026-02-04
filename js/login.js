const loginForm = document.getElementById('login-form');

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;
    alert(`Selamat datang, ${email}! (Simulasi login)`);
  });
}
