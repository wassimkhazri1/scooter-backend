const express = require("express");
const bcrypt = require("bcryptjs");
const { Utilisateur } = require("../models");
const { verifyToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

// ============================================
// LISTER TOUTES LES UTILISATEURS
// ============================================
router.get("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const utilisateurs = await Utilisateur.findAll({
      where: { role: "client" },
      attributes: { exclude: ["mot_de_passe"] },
    });
    res.json(utilisateurs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function creerUtilisateur({
  nom,
  prenom,
  email,
  telephone,
  mot_de_passe,
  role,
}) {
  if (!nom || !prenom || !email || !telephone || !mot_de_passe) {
    throw { status: 400, message: "Tous les champs sont requis" };
  }

  const existing = await Utilisateur.findOne({ where: { email } });
  if (existing) {
    throw { status: 400, message: "Cet email est déjà utilisé" };
  }

  const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

  const user = await Utilisateur.create({
    nom,
    prenom,
    email,
    telephone,
    mot_de_passe: hashedPassword,
    role: role || "client",
  });

  return user;
}
3;
// ============================================
// AJOUTER (admin uniquement)
// ============================================
router.post("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const user = await creerUtilisateur(req.body);
    res.status(201).json({
      id_utilisateur: user.id_utilisateur,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      date_creation: user.date_creation,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
