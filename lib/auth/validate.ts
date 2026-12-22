export const MIN_PASSWORD_LENGTH = 8;

export type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

export function readEmail(form: FormData) {
  const email = text(form, "email").trim().toLowerCase();
  // Only catches typos. Whether the address exists is Firebase's job.
  const error = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Enter an email address, like tobi@example.com.";
  return { email, error };
}

export function readLogin(form: FormData) {
  const { email, error } = readEmail(form);
  const password = text(form, "password");
  const errors: FieldErrors = {};
  if (error) errors.email = error;
  if (!password) errors.password = "Enter your password.";
  return { email, password, errors };
}

export function readSignup(form: FormData) {
  const { email, error } = readEmail(form);
  const name = text(form, "name").trim().replace(/\s+/g, " ").slice(0, 60);
  const password = text(form, "password");
  const errors: FieldErrors = {};
  if (!name) errors.name = "Enter your name.";
  if (error) errors.email = error;
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  return { name, email, password, errors };
}
