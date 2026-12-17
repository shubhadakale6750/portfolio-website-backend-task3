const form = document.getElementById("contactForm");

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const result = document.getElementById("formMessage");

  if (!name || !email || !message) {
    result.textContent = "Please fill in all fields.";
    result.style.color = "red";
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    result.textContent = "Please enter a valid email.";
    result.style.color = "red";
    return;
  }

  result.textContent = "Thank you! Your form is valid.";
  result.style.color = "green";

  form.reset();
});