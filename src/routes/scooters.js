const express = require("express");
const { Trottinette } = require("../models");
const { verifyToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

// ============================================
// TROTTINETTES DISPONIBLES (pour la carte)
// ============================================
router.get("/disponibles", async (req, res) => {
  try {
    const scooters = await Trottinette.findAll({
      where: {
        statut: "disponible",
        niveau_batterie: { [require("sequelize").Op.gt]: 20 },
      },
    });
    res.json(scooters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// ============================================
// LISTER TOUTES LES TROTTINETTES
// ============================================
router.get("/", async (req, res) => {
  try {
    const { statut } = req.query;
    const where = statut ? { statut } : {};

    const scooters = await Trottinette.findAll({ where });
    res.json(scooters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// DÉTAILS D'UNE TROTTINETTE
// ============================================
router.get("/:id", async (req, res) => {
  try {
    const scooter = await Trottinette.findByPk(req.params.id);
    if (!scooter)
      return res.status(404).json({ error: "Trottinette introuvable" });
    res.json(scooter);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// AJOUTER (admin uniquement)
// ============================================
router.post("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const { numero_serie, latitude, longitude, niveau_batterie } = req.body;

    const scooter = await Trottinette.create({
      numero_serie,
      latitude: latitude || 36.8065, // Tunis par défaut
      longitude: longitude || 10.1815,
      niveau_batterie: niveau_batterie || 100,
      statut: "disponible",
    });

    res.status(201).json(scooter);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/scooters/stats", verifyToken, async (req, res) => {
  try {
    const stats = {
      total: await Trottinette.count(),
      available: await Trottinette.count({ where: { statut: "disponible" } }),
      inUse: await Trottinette.count({ where: { statut: "en_utilisation" } }),
      maintenance: await Trottinette.count({
        where: { statut: "en_maintenance" },
      }),
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// ============================================
// MODIFIER STATUT (admin)
// ============================================
router.put("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const scooter = await Trottinette.findByPk(req.params.id);
    if (!scooter)
      return res.status(404).json({ error: "Trottinette introuvable" });

    const { statut, latitude, longitude, niveau_batterie } = req.body;

    if (statut) scooter.statut = statut;
    if (latitude !== undefined) scooter.latitude = latitude;
    if (longitude !== undefined) scooter.longitude = longitude;
    if (niveau_batterie !== undefined)
      scooter.niveau_batterie = niveau_batterie;

    await scooter.save();
    res.json(scooter);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
