import nodemailer from 'nodemailer';

// ✅ Create transporter
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ✅ Send welcome email
export const sendWelcomeEmail = async (to, name) => {
  try {
    await transporter.sendMail({
      from: `"E-Commerce App" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Welcome to E-commerce 🎉',
      html: `
        <h2>Hello ${name},</h2>
        <p>Your account has been created successfully.</p>
        <p>Welcome to our platform 🚀</p>
      `,
    });

    console.log("✅ Email sent successfully");
  } catch (error) {
    console.log("❌ Email error 👉", error);
  }
};