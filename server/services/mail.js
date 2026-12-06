import ejs from "ejs";
import { readFile } from "fs/promises";
import nodemailer from "nodemailer";
import path from "path";

export async function sendEmail(options) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass || !options?.email) return;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.hostinger.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: { user, pass },
  });
  let html = options.html || "";
  if (options.templatePath) {
    const filePath = path.join(process.cwd(), "server", "template", "email", options.templatePath);
    const template = await readFile(filePath, "utf-8");
    html = ejs.render(template, options.templateData || {});
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || user,
    to: options.email,
    subject: options.subject,
    html,
  });
}
