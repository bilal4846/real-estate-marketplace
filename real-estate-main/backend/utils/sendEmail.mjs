// // utils/sendEmail.js
// import nodemailer from 'nodemailer';

// export const sendReplyEmail = async (to: string, reply: string) => {
//   const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: { user: 'your-email@gmail.com', pass: 'app-password' },
//   });

//   await transporter.sendMail({
//     from: 'RealEstate <no-reply@yourapp.com>',
//     to,
//     subject: 'Agent Replied to Your Inquiry',
//     text: `Reply: ${reply}`,
//   });
// };