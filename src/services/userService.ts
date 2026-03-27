export const API_BASE = "http://localhost:8080/api";

export interface UserRegistration {
  fullName: string;
  email: string;
  password?: string;
  role: string;
}

export const registerUser = async (data: UserRegistration) => {
  const res = await fetch(`${API_BASE}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error("Registration Failed: " + await res.text());
  }
  return res.json();
};

export const loginUser = async (data: {email: string, password?: string}) => {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error("Login Failed: " + await res.text());
  }
  return res.json();
};
