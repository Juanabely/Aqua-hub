const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send OTP email
exports.sendOTPEmail = async (email, otp, name) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Verify Your Email - Aqua Reach Hub',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to Aqua Reach Hub!</h2>
          <p>Hi ${name},</p>
          <p>Thank you for signing up. Please use the following OTP to verify your email address:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #1f2937; font-size: 32px; letter-spacing: 5px; margin: 0;">${otp}</h1>
          </div>
          <p>This OTP will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 12px;">Aqua Reach Hub - Community Water Project</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
};

// Send invite email
exports.sendInviteEmail = async (email, inviteToken, role, invitedByName) => {
  try {
    const transporter = createTransporter();
    const inviteUrl = `${process.env.CLIENT_URL}/accept-invite?token=${inviteToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `You're Invited to Join Aqua Reach Hub as a ${role}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">You've Been Invited!</h2>
          <p>${invitedByName} has invited you to join Aqua Reach Hub as a <strong>${role}</strong>.</p>
          <p>Aqua Reach Hub is a community water project platform where you can contribute to bringing clean water to communities.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${inviteUrl}" style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Accept Invitation</a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Or copy and paste this link into your browser:</p>
          <p style="background-color: #f3f4f6; padding: 10px; word-break: break-all; font-size: 12px;">${inviteUrl}</p>
          <p style="color: #6b7280; font-size: 12px;">This invitation will expire in 7 days.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 12px;">Aqua Reach Hub - Community Water Project</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Invite email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
};

// Send payment confirmation email
exports.sendPaymentConfirmationEmail = async (email, name, amount, currency) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Payment Confirmation - Aqua Reach Hub',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Payment Received!</h2>
          <p>Hi ${name},</p>
          <p>Thank you for your contribution to Aqua Reach Hub.</p>
          <div style="background-color: #f3f4f6; padding: 20px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Amount:</strong> ${(amount / 100).toFixed(2)} ${currency.toUpperCase()}</p>
            <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <p>Your contribution helps bring clean water to communities in need.</p>
          <p>Thank you for making a difference!</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 12px;">Aqua Reach Hub - Community Water Project</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Payment confirmation email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
};
