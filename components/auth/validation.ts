export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[0-9\s-]{8,16}$/;

export function validateEmailOrPhone(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Enter your email address or phone number.";
  }
  if (trimmed.includes("@")) {
    return EMAIL_REGEX.test(trimmed)
      ? null
      : "Enter a valid email address.";
  }
  return PHONE_REGEX.test(trimmed)
    ? null
    : "Enter a valid email address or phone number.";
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Email address is required.";
  }
  return EMAIL_REGEX.test(trimmed) ? null : "Enter a valid email address.";
}

export function validatePhone(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Phone number is required.";
  }
  return PHONE_REGEX.test(trimmed) ? null : "Enter a valid phone number.";
}

export function validateFullName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Full name is required.";
  }
  if (trimmed.length < 2) {
    return "Full name must be at least 2 characters.";
  }
  return null;
}

export function validatePassword(value: string, minLength = 8): string | null {
  if (!value) {
    return "Password is required.";
  }
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | null {
  if (!confirmPassword) {
    return "Confirm your password.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
};

export function getPasswordStrength(value: string): PasswordStrength {
  if (!value) {
    return { score: 0, label: "" };
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;

  const labels: Record<number, string> = {
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Strong",
  };

  return {
    score: score as 0 | 1 | 2 | 3 | 4,
    label: labels[score] ?? "Weak",
  };
}
