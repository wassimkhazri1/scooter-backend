const sequelize = require("../config/db");

const Utilisateur = require("./Utilisateur");
const Trottinette = require("./Trottinette");
const Reservation = require("./Reservation");
const Location = require("./Location");
const Paiement = require("./Paiement");
const Tarif = require("./Tarif");

// ============================================
// ASSOCIATIONS CORRIGÉES
// ============================================

// Utilisateur → Reservation (1:N)
Utilisateur.hasMany(Reservation, {
  foreignKey: "id_client",
  as: "reservations",
});
Reservation.belongsTo(Utilisateur, { foreignKey: "id_client", as: "client" });

// Trottinette → Reservation (1:N)
Trottinette.hasMany(Reservation, {
  foreignKey: "id_trottinette",
  as: "reservations",
});
Reservation.belongsTo(Trottinette, {
  foreignKey: "id_trottinette",
  as: "trottinette",
});

// Reservation → Location (1:1)
Reservation.hasOne(Location, { foreignKey: "id_reservation", as: "location" }); // ← AJOUTE "as"
Location.belongsTo(Reservation, {
  foreignKey: "id_reservation",
  as: "reservation",
});

// Location → Paiement (1:1)
Location.hasOne(Paiement, { foreignKey: "id_location", as: "paiement" }); // ← AJOUTE "as"
Paiement.belongsTo(Location, { foreignKey: "id_location", as: "location" });

module.exports = {
  sequelize,
  Utilisateur,
  Trottinette,
  Reservation,
  Location,
  Paiement,
  Tarif,
};
