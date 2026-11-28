// const express = require("express");
// const { Op } = require("sequelize");
// const {
//   Location,
//   Reservation,
//   Trottinette,
//   Utilisateur,
// } = require("../models");
// const { verifyToken } = require("../middleware/auth");

// const router = express.Router();

// // ============================================
// // ROUTE POUR RÉCUPÉRER TOUTES LES LOCATIONS
// // ============================================
// router.get("/", verifyToken, async (req, res) => {
//   try {
//     const locations = await Location.findAll({
//       include: [
//         {
//           model: Reservation,
//           as: "reservation",
//           include: [
//             {
//               model: Trottinette,
//               as: "trottinette",
//               attributes: [
//                 "id_trottinette",
//                 "numero_serie",
//                 "statut",
//                 "niveau_batterie",
//               ],
//             },
//             {
//               model: Utilisateur,
//               as: "client",
//               attributes: ["id_utilisateur", "nom", "email"],
//             },
//           ],
//         },
//       ],
//       order: [["date_debut", "DESC"]],
//     });

//     res.json(locations);
//   } catch (error) {
//     console.error("Erreur lors de la récupération des locations:", error);
//     res.status(500).json({
//       error: "Erreur serveur",
//       details: error.message,
//     });
//   }
// });

// // ============================================
// // ROUTE POUR RÉCUPÉRER UNE LOCATION SPÉCIFIQUE
// // ============================================
// router.get("/:id", verifyToken, async (req, res) => {
//   try {
//     const { id } = req.params;
//     const location = await Location.findByPk(id, {
//       include: [
//         {
//           model: Reservation,
//           as: "reservation",
//           include: [
//             {
//               model: Trottinette,
//               as: "trottinette",
//               attributes: ["id_trottinette", "numero_serie", "statut"],
//             },
//             {
//               model: Utilisateur,
//               as: "client",
//               attributes: ["id_utilisateur", "nom", "email"],
//             },
//           ],
//         },
//       ],
//     });

//     if (!location) {
//       return res.status(404).json({ error: "Location non trouvée" });
//     }

//     res.json(location);
//   } catch (error) {
//     console.error("Erreur lors de la récupération de la location:", error);
//     res.status(500).json({
//       error: "Erreur serveur",
//       details: error.message,
//     });
//   }
// });

// // ============================================
// // ROUTE POUR LES STATISTIQUES PAR STATUT
// // ============================================
// router.get("/stats/:stats", verifyToken, async (req, res) => {
//   try {
//     const statut = req.params.stats;

//     const locations = await Location.findAll({
//       include: [
//         {
//           model: Reservation,
//           as: "reservation",
//           attributes: [
//             "statut",
//             "id_client",
//             "id_trottinette",
//             "date_reservation",
//           ],
//           where: statut ? { statut } : undefined,
//           required: !!statut,
//         },
//       ],
//       order: [["date_debut", "DESC"]],
//     });

//     res.json(locations);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // ============================================
// // ✅ ROUTE CORRIGÉE POUR LES ACTIVITÉS RÉCENTES
// // ============================================
// router.get("/activities/recent", verifyToken, async (req, res) => {
//   try {
//     const limit = parseInt(req.query.limit) || 10;

//     // Remplacer les méthodes Mongoose par Sequelize
//     const recentActivities = await Location.findAll({
//       limit: limit,
//       order: [["date_debut", "DESC"]], // Sequelize utilise order au lieu de sort
//       include: [
//         {
//           model: Reservation,
//           as: "reservation",
//           required: true,
//           include: [
//             {
//               model: Trottinette,
//               as: "trottinette",
//               attributes: [
//                 "id_trottinette",
//                 "numero_serie",
//                 "statut",
//                 "niveau_batterie",
//               ],
//             },
//             {
//               model: Utilisateur,
//               as: "client",
//               attributes: ["id_utilisateur", "nom", "email"],
//             },
//           ],
//         },
//       ],
//     });

//     // Formater les données pour le frontend
//     const formattedActivities = recentActivities.map((location) => {
//       const reservation = location.reservation;
//       const trottinette = reservation?.trottinette;
//       const utilisateur = reservation?.client;

//       // Déterminer l'action
//       let action = "Location en cours";
//       if (location.date_fin) {
//         action = "Location terminée";
//       } else if (!location.date_debut) {
//         action = "Location créée";
//       }

//       return {
//         id: location.id_location,
//         scooterId: trottinette?.id_trottinette || "N/A",
//         scooter: trottinette?.numero_serie || "N/A",
//         scooterStatus: trottinette?.statut || "N/A",
//         battery: trottinette?.niveau_batterie || 0,
//         user: utilisateur?.nom || "Utilisateur inconnu",
//         userId: utilisateur?.id_utilisateur || "N/A",
//         userEmail: utilisateur?.email || "N/A",
//         action: action,
//         timestamp: location.date_debut,
//         startTime: location.date_debut,
//         endTime: location.date_fin,
//         status: location.date_fin ? "terminée" : "en_cours",
//         distance: location.distance_parcourue || 0,
//         duree: location.duree || 0,
//         reservationId: location.id_reservation,
//         startLat: location.latitude_debut,
//         startLng: location.longitude_debut,
//         endLat: location.latitude_fin,
//         endLng: location.longitude_fin,
//       };
//     });

//     res.json(formattedActivities);
//   } catch (error) {
//     console.error("Erreur activités récentes:", error);
//     res.status(500).json({
//       error: "Erreur lors de la récupération des activités",
//       details: error.message,
//     });
//   }
// });

// // ============================================
// // ROUTE POUR LES STATISTIQUES GLOBALES
// // ============================================
// router.get("/stats", verifyToken, async (req, res) => {
//   try {
//     const [total, enCours, terminees] = await Promise.all([
//       Location.count(),
//       Location.count({ where: { date_fin: null } }),
//       Location.count({ where: { date_fin: { [Op.ne]: null } } }),
//     ]);

//     res.json({
//       total,
//       enCours,
//       terminees,
//     });
//   } catch (error) {
//     console.error("Erreur stats locations:", error);
//     res.status(500).json({ error: error.message });
//   }
// });

// // ============================================
// // ROUTE DE TEST
// // ============================================
// router.get("/test", (req, res) => {
//   res.json({
//     message: "✅ Routes des locations fonctionnelles !",
//     endpoints: [
//       "GET /locations",
//       "GET /locations/:id",
//       "GET /locations/stats/:stats",
//       "GET /locations/activities/recent?limit=10",
//       "GET /locations/stats",
//     ],
//   });
// });

// module.exports = router;

// routes/locations.js
const express = require("express");
const { Op, fn, col, literal } = require("sequelize");
const {
  Location,
  Reservation,
  Trottinette,
  Utilisateur,
} = require("../models");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

/* =====================================================================
   HELPERS
   ===================================================================== */

const TARIF_PAR_MINUTE = 0.5;
const TARIF_PAR_KM = 1;

function calculerTarif(location) {
  let total = 0;
  if (location.duree) total += location.duree * TARIF_PAR_MINUTE;
  if (location.distance_parcourue)
    total += parseFloat(location.distance_parcourue) * TARIF_PAR_KM;
  return Math.round(total * 1000) / 1000;
}

function debutJour(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function finJour(d = new Date()) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function ilYaNJours(n) {
  const x = new Date();
  x.setDate(x.getDate() - n);
  x.setHours(0, 0, 0, 0);
  return x;
}

/* =====================================================================
   ⚠️ ORDRE CRITIQUE : routes spécifiques AVANT /:id
   ===================================================================== */

/* ---------- 1) /stats/dashboard (utilisé par le React Dashboard) ---------- */
router.get("/stats/dashboard", verifyToken, async (req, res) => {
  try {
    const maintenant = new Date();
    const debutAujourdhui = debutJour(maintenant);
    const debutSemaine = ilYaNJours(7);
    const debutMois = new Date(
      maintenant.getFullYear(),
      maintenant.getMonth(),
      1,
    );

    // --- Stats globales ---
    const [totalLocations, locationsAujourdhui, locationsEnCours] =
      await Promise.all([
        Location.count(),
        Location.count({
          where: { date_debut: { [Op.gte]: debutAujourdhui } },
        }),
        Location.count({ where: { date_fin: null } }),
      ]);

    // --- Chiffre d'affaires (calculé via duree / distance en SQL) ---
    // ⚠️ SQL : duree * 0.5 + distance * 1
    const exprTarif = literal(
      `(COALESCE(duree,0) * ${TARIF_PAR_MINUTE} + COALESCE(distance_parcourue,0) * ${TARIF_PAR_KM})`,
    );

    const [caAujourdhui, caSemaine, caMois, caTotal] = await Promise.all([
      Location.sum(exprTarif, {
        where: { date_debut: { [Op.gte]: debutAujourdhui } },
      }),
      Location.sum(exprTarif, {
        where: { date_debut: { [Op.gte]: debutSemaine } },
      }),
      Location.sum(exprTarif, {
        where: { date_debut: { [Op.gte]: debutMois } },
      }),
      Location.sum(exprTarif),
    ]);

    // --- Taux d'utilisation : trottinettes en location / total trottinettes ---
    const [totalTrott, enLocation] = await Promise.all([
      Trottinette.count(),
      Trottinette.count({ where: { statut: "en_location" } }),
    ]);
    const tauxUtilisation = totalTrott
      ? Math.round((enLocation / totalTrott) * 10000) / 100
      : 0;

    // --- Locations par jour (7 derniers jours) ---
    const rows = await Location.findAll({
      attributes: [
        [fn("DATE", col("date_debut")), "date"],
        [fn("COUNT", col("id_location")), "count"],
        [
          literal(
            `SUM(COALESCE(duree,0) * ${TARIF_PAR_MINUTE} + COALESCE(distance_parcourue,0) * ${TARIF_PAR_KM})`,
          ),
          "revenus",
        ],
      ],
      where: { date_debut: { [Op.gte]: ilYaNJours(6) } },
      group: [literal("DATE(date_debut)")],
      order: [[literal("DATE(date_debut)"), "ASC"]],
      raw: true,
    });

    // Remplir les jours manquants
    const map = new Map(rows.map((r) => [String(r.date), r]));
    const locationsParJour = [];
    for (let i = 6; i >= 0; i--) {
      const d = ilYaNJours(i);
      const key = d.toISOString().slice(0, 10);
      const row = map.get(key);
      locationsParJour.push({
        date: key,
        count: row ? Number(row.count) : 0,
        revenus: row ? Number(row.revenus || 0) : 0,
      });
    }

    // --- Trottinettes populaires (top 5) ---
    const populaires = await Location.findAll({
      attributes: [
        [col("reservation.id_trottinette"), "id"],
        [fn("COUNT", col("Location.id_location")), "nombre"],
      ],
      include: [
        {
          model: Reservation,
          as: "reservation",
          attributes: [],
          required: true,
          include: [
            {
              model: Trottinette,
              as: "trottinette",
              attributes: ["numero_serie"],
            },
          ],
        },
      ],
      group: [
        "reservation.id_trottinette",
        "reservation->trottinette.id_trottinette",
      ],
      order: [[literal("nombre"), "DESC"]],
      limit: 5,
      raw: false,
    });

    const trottinettesPopulaires = populaires.map((p) => ({
      id: p.get("id"),
      nom: p.reservation?.trottinette?.numero_serie || `#${p.get("id")}`,
      nombre: Number(p.get("nombre")),
    }));

    // --- Revenus par mois (12 derniers mois) ---
    const revenusMoisRows = await Location.findAll({
      attributes: [
        [fn("DATE_FORMAT", col("date_debut"), "%Y-%m"), "mois"],
        [
          literal(
            `SUM(COALESCE(duree,0) * ${TARIF_PAR_MINUTE} + COALESCE(distance_parcourue,0) * ${TARIF_PAR_KM})`,
          ),
          "revenus",
        ],
      ],
      where: { date_debut: { [Op.gte]: ilYaNJours(365) } },
      group: [literal("DATE_FORMAT(date_debut, '%Y-%m')")],
      order: [[literal("mois"), "ASC"]],
      raw: true,
    });

    const revenusParMois = revenusMoisRows.map((r) => ({
      mois: r.mois,
      revenus: Math.round(Number(r.revenus || 0) * 100) / 100,
    }));

    // --- Répartition par statut de trottinette (pour le Dashboard) ---
    const repartitionStatut = await Trottinette.findAll({
      attributes: ["statut", [fn("COUNT", col("id_trottinette")), "count"]],
      group: ["statut"],
      raw: true,
    });

    res.json({
      // Champs attendus par DashboardStats (locationApi.ts)
      totalLocations,
      locationsAujourdhui,
      locationsEnCours,
      chiffreAffaires: {
        aujourdhui: Number(caAujourdhui || 0),
        semaine: Number(caSemaine || 0),
        mois: Number(caMois || 0),
        total: Number(caTotal || 0),
      },
      tauxUtilisation,
      locationsParJour,
      trottinettesPopulaires,

      // Champs bonus utilisés par Charts.tsx du React
      repartitionStatut: repartitionStatut.map((r) => ({
        statut: r.statut,
        count: Number(r.count),
      })),
      revenusParMois,
    });
  } catch (error) {
    console.error("Erreur /stats/dashboard:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- 2) /stats (agrégat simple, rétro-compat Angular) ---------- */
router.get("/stats", verifyToken, async (req, res) => {
  try {
    const [total, enCours, terminees] = await Promise.all([
      Location.count(),
      Location.count({ where: { date_fin: null } }),
      Location.count({ where: { date_fin: { [Op.ne]: null } } }),
    ]);
    res.json({ total, enCours, terminees });
  } catch (error) {
    console.error("Erreur stats locations:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- 3) /activities/recent ---------- */
router.get("/activities/recent", verifyToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const type = req.query.type; // optionnel

    const where = {};
    if (type === "en_cours") where.date_fin = null;
    if (type === "terminee") where.date_fin = { [Op.ne]: null };

    const recent = await Location.findAll({
      where,
      limit,
      order: [["date_debut", "DESC"]],
      include: [
        {
          model: Reservation,
          as: "reservation",
          required: false,
          include: [
            {
              model: Trottinette,
              as: "trottinette",
              attributes: [
                "id_trottinette",
                "numero_serie",
                "statut",
                "niveau_batterie",
              ],
            },
            {
              model: Utilisateur,
              as: "client",
              attributes: ["id_utilisateur", "nom", "email"],
            },
          ],
        },
      ],
    });

    const formatted = recent.map((loc) => {
      const t = loc.reservation?.trottinette;
      const u = loc.reservation?.client;
      const termine = !!loc.date_fin;
      return {
        id: loc.id_location,
        type: termine ? "fin_location" : "debut_location",
        action: termine ? "Location terminée" : "Location en cours",
        message: termine
          ? `Location #${loc.id_location} terminée`
          : `Location #${loc.id_location} en cours`,
        date: loc.date_debut,
        timestamp: loc.date_debut,
        user: u?.nom || "Utilisateur inconnu",
        userId: u?.id_utilisateur || null,
        userEmail: u?.email || null,
        status: termine ? "terminee" : "en_cours",
        scooterId: t?.id_trottinette || null,
        scooter: t?.numero_serie || "N/A",
        scooterStatus: t?.statut || null,
        battery: t?.niveau_batterie ?? 0,
        distance: loc.distance_parcourue || 0,
        duree: loc.duree || 0,
        reservationId: loc.id_reservation,
        startLat: loc.latitude_debut,
        startLng: loc.longitude_debut,
        endLat: loc.latitude_fin,
        endLng: loc.longitude_fin,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error("Erreur activités récentes:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- 4) /activities/user/:userId ---------- */
router.get("/activities/user/:userId", verifyToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const userId = req.params.userId;

    const recent = await Location.findAll({
      limit,
      order: [["date_debut", "DESC"]],
      include: [
        {
          model: Reservation,
          as: "reservation",
          required: true,
          where: { id_client: userId },
          include: [
            {
              model: Trottinette,
              as: "trottinette",
              attributes: ["id_trottinette", "numero_serie"],
            },
          ],
        },
      ],
    });

    res.json(recent);
  } catch (error) {
    console.error("Erreur activités user:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- 5) /stats/:stats (statut) ---------- */
router.get("/stats/:stats", verifyToken, async (req, res) => {
  try {
    const statut = req.params.stats;
    const locations = await Location.findAll({
      include: [
        {
          model: Reservation,
          as: "reservation",
          attributes: [
            "statut",
            "id_client",
            "id_trottinette",
            "date_reservation",
          ],
          where: { statut },
          required: true,
        },
      ],
      order: [["date_debut", "DESC"]],
    });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- 6) /client/:clientId ---------- */
router.get("/client/:clientId", verifyToken, async (req, res) => {
  try {
    const locations = await Location.findAll({
      include: [
        {
          model: Reservation,
          as: "reservation",
          required: true,
          where: { id_client: req.params.clientId },
        },
      ],
      order: [["date_debut", "DESC"]],
    });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- 7) /trottinette/:trottinetteId ---------- */
router.get("/trottinette/:trottinetteId", verifyToken, async (req, res) => {
  try {
    const locations = await Location.findAll({
      include: [
        {
          model: Reservation,
          as: "reservation",
          required: true,
          where: { id_trottinette: req.params.trottinetteId },
        },
      ],
      order: [["date_debut", "DESC"]],
    });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- 8) /aujourdhui ---------- */
router.get("/aujourdhui", verifyToken, async (req, res) => {
  try {
    const locations = await Location.findAll({
      where: {
        date_debut: { [Op.between]: [debutJour(), finJour()] },
      },
      order: [["date_debut", "DESC"]],
    });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- 9) /revenus?periode=... ---------- */
router.get("/revenus", verifyToken, async (req, res) => {
  try {
    const periode = req.query.periode || "jour";
    let depuis;
    switch (periode) {
      case "jour":
        depuis = debutJour();
        break;
      case "semaine":
        depuis = ilYaNJours(7);
        break;
      case "mois":
        depuis = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        break;
      case "annee":
        depuis = new Date(new Date().getFullYear(), 0, 1);
        break;
      default:
        depuis = new Date(0);
    }

    const locations = await Location.findAll({
      where: { date_debut: { [Op.gte]: depuis } },
      attributes: ["id_location", "duree", "distance_parcourue", "date_debut"],
      raw: true,
    });

    const details = locations.map((l) => ({
      ...l,
      tarif: calculerTarif(l),
    }));
    const total = details.reduce((s, d) => s + d.tarif, 0);

    res.json({ total: Math.round(total * 100) / 100, details });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- 10) /test ---------- */
router.get("/test", (_req, res) => {
  res.json({
    message: "✅ Routes locations OK",
    endpoints: [
      "GET /locations",
      "GET /locations/:id",
      "GET /locations/stats",
      "GET /locations/stats/dashboard",
      "GET /locations/stats/:stats",
      "GET /locations/activities/recent",
      "GET /locations/activities/user/:userId",
      "GET /locations/client/:clientId",
      "GET /locations/trottinette/:trottinetteId",
      "GET /locations/aujourdhui",
      "GET /locations/revenus",
    ],
  });
});

/* ---------- ⚠️ /:id EN DERNIER ---------- */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id, {
      include: [
        {
          model: Reservation,
          as: "reservation",
          include: [
            {
              model: Trottinette,
              as: "trottinette",
              attributes: ["id_trottinette", "numero_serie", "statut"],
            },
            {
              model: Utilisateur,
              as: "client",
              attributes: ["id_utilisateur", "nom", "email"],
            },
          ],
        },
      ],
    });
    if (!location)
      return res.status(404).json({ error: "Location non trouvée" });
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", verifyToken, async (req, res) => {
  try {
    const locations = await Location.findAll({
      include: [
        {
          model: Reservation,
          as: "reservation",
          include: [
            {
              model: Trottinette,
              as: "trottinette",
              attributes: [
                "id_trottinette",
                "numero_serie",
                "statut",
                "niveau_batterie",
              ],
            },
            {
              model: Utilisateur,
              as: "client",
              attributes: ["id_utilisateur", "nom", "email"],
            },
          ],
        },
      ],
      order: [["date_debut", "DESC"]],
    });

    const formatted = locations.map((loc) => {
      const json = loc.toJSON();
      return { ...json, tarifTotal: calculerTarif(json) };
    });

    res.json(formatted);
  } catch (error) {
    console.error("Erreur récupération locations:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
