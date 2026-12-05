
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);
app.use(express.json());

const sentEmails = new Set();

function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error("Email settings are missing from the backend .env file.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD.replace(/\s/g, ""),
    },
  });
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SmartRecruitmentSystem backend is running!",
  });
});

app.get("/api/email/status", (req, res) => {
  res.json({
    configured: Boolean(
      process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD
    ),
  });
});

// Send assessment invitation or rejection email
app.post("/api/candidates/:id/decision", async (req, res) => {
  const { id } = req.params;
  const { name, email, role, decision } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({
      success: false,
      message: "Candidate name, email, and role are required.",
    });
  }

  if (!["shortlist", "reject"].includes(decision)) {
    return res.status(400).json({
      success: false,
      message: "Decision must be shortlist or reject.",
    });
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid candidate email address.",
    });
  }

  const emailKey = `${id}:${decision}`;

  if (sentEmails.has(emailKey)) {
    return res.status(409).json({
      success: false,
      message: "This decision email has already been sent in this server session.",
    });
  }

  try {
    const transporter = createTransporter();

    let subject;
    let text;

    if (decision === "shortlist") {
      const assessmentLink = process.env.ASSESSMENT_LINK;

      if (!assessmentLink) {
        return res.status(500).json({
          success: false,
          message: "ASSESSMENT_LINK is missing from .env.",
        });
      }

      subject = "Congratulations! You Have Been Shortlisted";

      text = `Dear ${name},

Congratulations! You have been shortlisted for the next round for the ${role} position.

Please complete the assessment using the link below:

${assessmentLink}

After reviewing your assessment, our recruitment team will contact you about the next steps.

Best wishes,
Recruitment Team
SmartRecruitmentSystem`;
    } else {
      subject = "Update on Your Job Application";

      text = `Dear ${name},

Thank you for your interest in the ${role} position and for the time you invested in our recruitment process.

After careful consideration, we have decided to move forward with another candidate whose qualifications more closely match our current requirements.

We appreciate your interest and wish you success in your future opportunities.

Best regards,
Recruitment Team
SmartRecruitmentSystem`;
    }

    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      text,
    });

    sentEmails.add(emailKey);

    return res.json({
      success: true,
      message: "Email sent successfully.",
      messageId: result.messageId,
    });
  } catch (error) {
    console.error("Email sending failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Email could not be sent. Check the backend email configuration.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
