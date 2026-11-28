const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { sequelize } = require("./src/models");

const authRoutes = require("./src/routes/auth");
const scootersRoutes = require("./src/routes/scooters");
const reservationsRoutes = require("./src/routes/reservations");
const paymentsRoutes = require("./src/routes/payments");
const utilisateursRoutes = require("./src/routes/utilisateurs");
const locationsRoutes = require("./src/routes/locations");

const app = express();

// CORS
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.options("*", cors());

// Body parser
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/scooters", scootersRoutes);
app.use("/reservations", reservationsRoutes);
app.use("/payments", paymentsRoutes);
app.use("/users", utilisateursRoutes);
app.use("/locations", locationsRoutes);

// Route de test
app.get("/", (req, res) => {
  res.json({ message: "🛴 API Scooter Rental - OK" });
});

// Synchronisation et démarrage
const PORT = process.env.PORT || 3000;

sequelize
  .sync({ alter: true })
  .then(() => {
    console.log("📦 Base de données synchronisée");
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Serveur lancé sur http://0.0.0.0:${PORT}`);
      console.log("");
      console.log("📋 Endpoints disponibles :");
      console.log(`  POST http://localhost:${PORT}/auth/register`);
      console.log(`  POST http://localhost:${PORT}/auth/login`);
      console.log(`  GET  http://localhost:${PORT}/scooters`);
      console.log(`  GET  http://localhost:${PORT}/scooters/disponibles`);
    });
  })
  .catch((err) => {
    console.error("❌ Erreur connexion BDD:", err.message);
  });
