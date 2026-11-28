const express = require("express");
const {
  Reservation,
  Trottinette,
  Location,
  Tarif,
  Paiement,
} = require("../models");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// ============================================
// MES RÉSERVATIONS
// ============================================
router.get("/mes-reservations", verifyToken, async (req, res) => {
  try {
    const reservations = await Reservation.findAll({
      where: { id_client: req.userId },
      include: [
        { model: Trottinette, as: "trottinette" },
        { model: Location, as: "location" },
      ],
      order: [["date_reservation", "DESC"]],
    });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// DÉMARRER UNE LOCATION (déverrouillage)
// ============================================
router.post("/:id/demarrer", verifyToken, async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id, {
      include: [{ model: Trottinette, as: "trottinette" }],
    });

    if (!reservation)
      return res.status(404).json({ error: "Réservation introuvable" });

    // Vérifier que c'est bien le client qui a réservé
    if (reservation.id_client !== req.userId) {
      return res.status(403).json({ error: "Accès non autorisé" });
    }

    // Vérifier que la réservation est toujours valide
    if (new Date() > new Date(reservation.date_expiration)) {
      reservation.statut = "annulee";
      await reservation.save();

      const scooter = await Trottinette.findByPk(reservation.id_trottinette);
      scooter.statut = "disponible";
      await scooter.save();

      return res.status(400).json({ error: "Réservation expirée" });
    }

    // Créer la location
    const scooter = await Trottinette.findByPk(reservation.id_trottinette);

    const newLocation = await Location.create({
      id_reservation: reservation.id_reservation,
      latitude_debut: scooter.latitude,
      longitude_debut: scooter.longitude,
    });

    // Mettre à jour la réservation et la trottinette
    reservation.statut = "confirmee";
    await reservation.save();

    scooter.statut = "en_location";
    await scooter.save();

    res.json({
      location: newLocation,
      message: "Location démarrée. Bonne route !",
    });
  } catch (err) {
    console.error("Erreur démarrer:", err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// TERMINER UNE LOCATION
// ============================================
router.post("/:id/terminer", verifyToken, async (req, res) => {
  try {
    const { latitude_fin, longitude_fin } = req.body;

    const reservation = await Reservation.findByPk(req.params.id, {
      include: [
        { model: Location, as: "location" },
        { model: Trottinette, as: "trottinette" },
      ],
    });

    if (!reservation)
      return res.status(404).json({ error: "Réservation introuvable" });

    const locationData = reservation.location;
    if (!locationData)
      return res.status(404).json({ error: "Location introuvable" });

    // Calculer la durée
    const dateDebut = new Date(locationData.date_debut);
    const dateFin = new Date();
    const dureeMinutes = Math.round((dateFin - dateDebut) / 60000);

    // Distance
    const distance = calculerDistance(
      locationData.latitude_debut,
      locationData.longitude_debut,
      latitude_fin,
      longitude_fin,
    );

    // Mettre à jour la location
    locationData.date_fin = dateFin;
    locationData.latitude_fin = latitude_fin;
    locationData.longitude_fin = longitude_fin;
    locationData.duree = dureeMinutes;
    locationData.distance_parcourue = distance;
    await locationData.save();

    // Calculer le montant
    const tarif = await Tarif.findOne({
      order: [["date_application", "DESC"]],
    });
    let montant = 0;
    if (tarif) {
      montant =
        parseFloat(tarif.prix_deverrouillage) +
        dureeMinutes * parseFloat(tarif.prix_par_minute);
      montant = Math.round(montant * 1000) / 1000;
    }

    // Créer le paiement
    const paiement = await Paiement.create({
      id_location: locationData.id_location,
      montant: montant,
      moyen_paiement: "carte_bancaire",
      statut_transaction: "en_attente",
    });

    // Mettre à jour la réservation
    reservation.statut = "terminee";
    await reservation.save();

    // Libérer la trottinette
    const scooter = await Trottinette.findByPk(reservation.id_trottinette);
    scooter.statut = "disponible";
    scooter.latitude = latitude_fin;
    scooter.longitude = longitude_fin;
    await scooter.save();

    res.json({
      location: locationData,
      duree: dureeMinutes,
      distance: distance,
      montant: montant,
      paiement: {
        id_paiement: paiement.id_paiement,
        montant: paiement.montant,
        statut: paiement.statut_transaction,
      },
      message: "Location terminée. Paiement en attente.",
    });
  } catch (err) {
    console.error("Erreur terminer:", err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// CRÉER UNE RÉSERVATION
// ============================================
router.post("/", verifyToken, async (req, res) => {
  try {
    const { id_trottinette } = req.body;
    const id_client = req.userId;

    const scooter = await Trottinette.findByPk(id_trottinette);
    if (!scooter)
      return res.status(404).json({ error: "Trottinette introuvable" });
    if (scooter.statut !== "disponible") {
      return res.status(400).json({ error: "Trottinette non disponible" });
    }

    const expiration = new Date();
    expiration.setMinutes(expiration.getMinutes() + 15);

    const reservation = await Reservation.create({
      id_client,
      id_trottinette,
      statut: "en_attente",
      date_expiration: expiration,
    });

    scooter.statut = "reservee";
    await scooter.save();

    res.status(201).json({
      reservation,
      message: "Réservation créée. Vous avez 15 minutes pour déverrouiller.",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fonction utilitaire
function calculerDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

module.exports = router;
