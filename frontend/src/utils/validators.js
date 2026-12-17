const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const fields = {};
  if (!email.trim()) fields.email = "Email is required";
  else if (!emailPattern.test(email.trim())) fields.email = "Enter a valid email address";
  if (!password) fields.password = "Password is required";
  return fields;
}

export function validateRegister(values) {
  const fields = {};
  const name = values.name.trim();

  if (!name) fields.name = "Full name is required";
  else if (name.length < 2) fields.name = "Name must be at least 2 characters";

  if (!values.email.trim()) fields.email = "Email is required";
  else if (!emailPattern.test(values.email.trim())) fields.email = "Enter a valid email address";

  if (!values.password) fields.password = "Password is required";
  else if (values.password.length < 8) fields.password = "Password must be at least 8 characters";
  else if (!/[a-z]/.test(values.password) || !/[A-Z]/.test(values.password) || !/\d/.test(values.password)) {
    fields.password = "Password must contain uppercase, lowercase, and numeric characters";
  }

  if (!values.confirmPassword) fields.confirmPassword = "Please confirm your password";
  else if (values.password !== values.confirmPassword) fields.confirmPassword = "Passwords don't match";

  if (!values.acceptedTerms) fields.acceptedTerms = "Accept the Terms and Conditions to continue";
  return fields;
}