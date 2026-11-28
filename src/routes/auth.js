const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Utilisateur } = require("../models");

const router = express.Router();

// ============================================
// INSCRIPTION
// ============================================
router.post("/register", async (req, res) => {
  try {
    const { nom, prenom, email, telephone, mot_de_passe, role } = req.body;

    // Validation
    if (!nom || !prenom || !email || !telephone || !mot_de_passe) {
      return res.status(400).json({ error: "Tous les champs sont requis" });
    }

    // Vérifier email unique
    const existing = await Utilisateur.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "Cet email est déjà utilisé" });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    // Créer l'utilisateur
    const user = await Utilisateur.create({
      nom,
      prenom,
      email,
      telephone,
      mot_de_passe: hashedPassword,
      role: role || "client",
    });

    // Générer token
    const token = jwt.sign(
      { id: user.id_utilisateur, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    // Réponse sans le mot de passe
    res.status(201).json({
      token,
      user: {
        id_utilisateur: user.id_utilisateur,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        date_creation: user.date_creation,
      },
    });
  } catch (err) {
    console.error("Erreur register:", err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// CONNEXION
// ============================================
router.post("/login", async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    console.log("=== LOGIN ===");
    console.log("Email:", email);
    console.log("Mot de passe reçu:", mot_de_passe ? "******" : "VIDE");

    if (!email || !mot_de_passe) {
      return res.status(400).json({ error: "Email et mot de passe requis" });
    }

    // Chercher l'utilisateur
    const user = await Utilisateur.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    console.log("User trouvé:", user.email);

    // Vérifier le mot de passe
    const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

    if (!valid) {
      return res.status(401).json({ error: "Mot de passe incorrect" });
    }

    // Générer token
    const token = jwt.sign(
      { id: user.id_utilisateur, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.json({
      token,
      user: {
        id_utilisateur: user.id_utilisateur,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        date_creation: user.date_creation,
      },
    });
  } catch (err) {
    console.error("Erreur login:", err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// PROFIL (protégé)
// ============================================
router.get("/profile", async (req, res) => {
  try {
    const token = req.headers["authorization"]?.split(" ")[1];
    if (!token) return res.status(403).json({ error: "Token requis" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await Utilisateur.findByPk(decoded.id, {
      attributes: { exclude: ["mot_de_passe"] },
    });

    if (!user)
      return res.status(404).json({ error: "Utilisateur introuvable" });

    res.json(user);
  } catch (err) {
    res.status(401).json({ error: "Token invalide" });
  }
});

module.exports = router;
