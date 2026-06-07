const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"BACKEND_LEDGER" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

const sendRegisterMail = async (username, email) => {
  const subject = "Welcome to Backend Ledger";
  const text = `Hi ${username}, Welcome to Backend Ledger! Your account has been created with this email address: ${email}.
                  You can sign in anytime to manage your ledger and track your transactions. If you did not create this account, 
                  please ignore this email or contact support.Thanks,The Backend Ledger Team`;
  const html = `
                  <!DOCTYPE html>
                  <html lang="en">
                  <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Welcome to Backend Ledger</title>
                  </head>
                  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5;padding:24px 0;">
                      <tr>
                        <td align="center">
                          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
                            <tr>
                              <td style="background-color:#1e40af;padding:24px 32px;">
                                <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:600;">Backend Ledger</h1>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:32px;">
                                <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">Hi ${username},</p>
                                <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                  Welcome to <strong>Backend Ledger</strong>! Your account is ready.
                                </p>
                                <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                  Registered email: <strong>${email}</strong>
                                </p>
                                <p style="margin:0 0 24px;font-size:16px;line-height:24px;color:#52525b;">
                                  Sign in to manage your ledger and track your transactions.
                                </p>
                                <a href="${process.env.APP_URL || 'http://localhost:3000'}/login"
                                   style="display:inline-block;background-color:#1e40af;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:12px 24px;border-radius:6px;">
                                  Sign in
                                </a>
                                <p style="margin:24px 0 0;font-size:14px;line-height:20px;color:#71717a;">
                                  If you did not create this account, you can safely ignore this email.
                                </p>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:16px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;">
                                <p style="margin:0;font-size:12px;line-height:18px;color:#a1a1aa;text-align:center;">
                                  © ${new Date().getFullYear()} Backend Ledger. All rights reserved.
                                </p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                  </html>`;
  await sendEmail(email, subject, text, html);
}

const sendTransactionMail = async (email, transactionId, amount, status, type, fromAccount) => {
  const subject = "Transaction Completed";
  const text = `Hi Your transaction has been completed successfully.
                  You can sign in anytime to manage your ledger and track your transactions. If you did not create this account, 
                  please ignore this email or contact support.Thanks,The Backend Ledger Team`;
  const html = `
                  <!DOCTYPE html>
                  <html lang="en">
                  <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Transaction Completed</title>
                  </head>
                  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5;padding:24px 0;">
                      <tr>
                        <td align="center">
                          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
                            <tr>
                              <td style="background-color:#1e40af;padding:24px 32px;">
                                <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:600;">Backend Ledger</h1>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:32px;">
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">Hi ${email},</p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Your transaction has been completed successfully.
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction ID: <strong>${transactionId}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Amount: <strong>${amount}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Date: <strong>${new Date().toLocaleDateString()}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Time: <strong>${new Date().toLocaleTimeString()}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Status: <strong>${status}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Type: <strong>${type}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction From Account: <strong>${fromAccount}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Amount: <strong>${amount}</strong>
                              </p>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:16px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;">
                                <p style="margin:0;font-size:12px;line-height:18px;color:#a1a1aa;text-align:center;">
                                  © ${new Date().getFullYear()} Backend Ledger. All rights reserved.
                                </p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                  </html>`;
  await sendEmail(email, subject, text, html);
}

const sendTransactionFailedMail = async (email, transactionId, amount, status, type, fromAccount) => {
  const subject = "Transaction Failed";
  const text = `Hi Your transaction has been failed.
                  You can sign in anytime to manage your ledger and track your transactions. If you did not create this account, 
                  please ignore this email or contact support.Thanks,The Backend Ledger Team`;
  const html = `
                  <!DOCTYPE html>
                  <html lang="en">
                  <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Transaction Failed</title>
                  </head>
                  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5;padding:24px 0;">
                      <tr>
                        <td align="center">
                          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
                            <tr>
                              <td style="background-color:#1e40af;padding:24px 32px;">
                                <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:600;">Backend Ledger</h1>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:32px;">
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">Hi ${username},</p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Your transaction has been failed.
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction ID: <strong>${transactionId}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Amount: <strong>${amount}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Date: <strong>${new Date().toLocaleDateString()}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Time: <strong>${new Date().toLocaleTimeString()}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Status: <strong>${status}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Type: <strong>${type}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction From Account: <strong>${fromAccount}</strong>
                              </p>
                              <p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;">
                                Transaction Amount: <strong>${amount}</strong>
                              </p>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:16px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;">
                                <p style="margin:0;font-size:12px;line-height:18px;color:#a1a1aa;text-align:center;">
                                  © ${new Date().getFullYear()} Backend Ledger. All rights reserved.  
                                </p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                  </html>`;
  await sendEmail(email, subject, text, html);
}
module.exports = {
  transporter,
  sendEmail,
  sendRegisterMail,
  sendTransactionMail,
  sendTransactionFailedMail
};