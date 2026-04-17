function getEnvironmentVariable(name: string, defaultValue?: string): string {
  const value = process.env[name] ?? defaultValue;

  if (value === undefined) {
    throw new Error(`Environment variable ${name} is required`);
  }

  return value;
}

const CONFIG = {
  port: Number.parseInt(getEnvironmentVariable('PORT', '8080'), 10),
  jwtSecret: getEnvironmentVariable('JWT_SECRET', 'super-secret-change-me'),
  jwtExpiresIn: getEnvironmentVariable('JWT_EXPIRES_IN', '1d'),
  smtpHost: getEnvironmentVariable('SMTP_HOST', 'sandbox.smtp.mailtrap.io'),
  smtpPort: Number.parseInt(getEnvironmentVariable('SMTP_PORT', '2525'), 10),
  smtpAuthUser: getEnvironmentVariable('SMTP_AUTH_USER', ''),
  smtpAuthPass: getEnvironmentVariable('SMTP_AUTH_PASS', ''),
  senderEmail: getEnvironmentVariable('SENDER_EMAIL', 'noreply@ecommapi.local'),
  uploadDir: getEnvironmentVariable('UPLOAD_DIR', 'uploads'),
};

export default CONFIG;
