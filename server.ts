import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/send", async (req, res) => {
    const { userName, message } = req.body;

    if (!userName || !message) {
      return res.status(400).json({ error: "Name and message are required" });
    }

    try {
      // 1. Configure Transporter
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: process.env.SMTP_PORT === "465",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // 2. Format Email
      const mailOptions = {
        from: `SAMVERGE LogOut <${process.env.SMTP_USER}>`,
        to: process.env.SUPERVISOR_EMAIL || "ss.semiloreade@gmail.com",
        subject: `[Daily Log] ${userName} - ${today}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
            <div style="background-color: #000000; padding: 32px 24px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;">SAMVERGE LOGOUT</h1>
            </div>
            
            <div style="padding: 32px 24px;">
              <div style="margin-bottom: 32px;">
                <p style="margin: 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">From</p>
                <p style="margin: 4px 0 0 0; color: #111827; font-size: 18px; font-weight: 600;">${userName}</p>
                <p style="margin: 4px 0 0 0; color: #9ca3af; font-size: 13px;">${today}</p>
              </div>
              
              <div style="background-color: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #f3f4f6; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                <p style="margin: 0; color: #374151; font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
              </div>
            </div>
            
            <div style="padding: 24px; text-align: center; background-color: #f3f4f6;">
              <p style="margin: 0; color: #9ca3af; font-size: 11px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em;">Forwarded automatically • Confidential Team Log</p>
            </div>
          </div>
        `,
      };

      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        throw new Error("SMTP configuration is missing in environment variables.");
      }

      await transporter.sendMail(mailOptions);
      
      return res.status(201).json({
        success: true,
        message: "Message sent successfully to supervisor.",
      });

    } catch (error) {
      console.error("Mailing error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to send log email.",
        errorDetails: error.message,
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
