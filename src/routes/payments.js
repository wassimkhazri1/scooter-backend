const express = require("express");
const { Paiement, Location, Tarif } = require("../models");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// ============================================
// CALCULER ET PAYER
// ============================================
router.post("/", verifyToken, async (req, res) => {
  try {
    const { id_location, moyen_paiement } = req.body;

    // Récupérer la location
    const location = await Location.findByPk(id_location);
    if (!location)
      return res.status(404).json({ error: "Location introuvable" });

    // Récupérer le tarif en vigueur
    const tarif = await Tarif.findOne({
      order: [["date_application", "DESC"]],
    });
    if (!tarif) return res.status(500).json({ error: "Aucun tarif configuré" });

    // Calculer le montant
    const montant =
      parseFloat(tarif.prix_deverrouillage) +
      location.duree * parseFloat(tarif.prix_par_minute);
    const montantArrondi = Math.round(montant * 1000) / 1000;

    // Créer le paiement
    const paiement = await Paiement.create({
      id_location,
      montant: montantArrondi,
      moyen_paiement: moyen_paiement || "carte_bancaire",
      statut_transaction: "accepte", // Simulé pour l'instant
    });

    res.json({
      paiement,
      recu: {
        montant: montantArrondi,
        duree: location.duree,
        tarif_applique: {
          deverrouillage: tarif.prix_deverrouillage,
          par_minute: tarif.prix_par_minute,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// HISTORIQUE DES PAIEMENTS
// ============================================
router.get("/historique", verifyToken, async (req, res) => {
  try {
    const paiements = await Paiement.findAll({
      include: [
        {
          model: Location,
          as: "location",
          include: [
            {
              model: require("../models").Reservation,
              as: "reservation",
              where: { id_client: req.userId },
            },
          ],
        },
      ],
      order: [["date_paiement", "DESC"]],
    });
    res.json(paiements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
