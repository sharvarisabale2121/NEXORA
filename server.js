const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

const PORT = process.env.PORT || 5000;

// Allow laptop and phone connections
const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  "http://127.0.0.1:5500,http://localhost:5500,http://192.168.1.8:5500"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("This origin is not allowed by CORS."));
    },
  }),
);

app.use(express.json({ limit: "10kb" }));
// Protect admin dashboard and contact data in production
if (process.env.NODE_ENV === "production") {
  app.use((req, res, next) => {
    if (req.path.startsWith("/admin") || req.path.startsWith("/api/contacts")) {
      return res.sendStatus(404);
    }
    next();
  });
}
app.use(express.static("public"));
// Contact form rate limiter
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many messages. Please try again later.",
  },
});

// Contact Schema
const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
  },
  { timestamps: true },
);

const Contact = mongoose.model("Contact", contactSchema);

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "NEXORA backend is running.",
  });
});

// Submit Contact Form
app.post("/api/contact", contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        message: "Please complete all fields correctly.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      cleanName.length < 2 ||
      cleanName.length > 80 ||
      !emailPattern.test(cleanEmail) ||
      cleanEmail.length > 120 ||
      cleanSubject.length < 3 ||
      cleanSubject.length > 120 ||
      cleanMessage.length < 10 ||
      cleanMessage.length > 2000
    ) {
      return res.status(400).json({
        message: "Please check the form fields and try again.",
      });
    }

    const savedContact = await Contact.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });

    return res.status(201).json({
      message: "Thank you! Your message has been received.",
      id: savedContact._id,
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return res.status(500).json({
      message: "Server error. Please try again later.",
    });
  }
});

// Get All Contact Messages
app.get("/api/contacts", async (req, res) => {
  try {
    const contacts = await Contact.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts: contacts,
    });
  } catch (error) {
    console.error("Error fetching contacts:", error);

    res.status(500).json({
      success: false,
      message: "Could not fetch contact messages",
    });
  }
});

// Delete Contact Message
app.delete("/api/contacts/:id", async (req, res) => {
  try {
    const deletedContact = await Contact.findByIdAndDelete(req.params.id);

    if (!deletedContact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    console.error("Delete error:", error);

    res.status(500).json({
      success: false,
      message: "Could not delete contact",
    });
  }
});

// Error Handler
app.use((error, req, res, next) => {
  console.error(error.message);

  if (error.message.includes("CORS")) {
    return res.status(403).json({
      message: "This website origin is not allowed.",
    });
  }

  return res.status(500).json({
    message: "Something went wrong on the server.",
  });
});

// Start Backend
async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI. Check your .env file.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB.");

    // Important: allow other devices on the network
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`NEXORA backend running on port ${PORT}`);
      console.log("Network access enabled.");
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);

    process.exit(1);
  }
}

startServer();
