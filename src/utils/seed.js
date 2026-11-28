const { sequelize, Utilisateur, Trottinette, Tarif } = require("../models");
const bcrypt = require("bcryptjs");

async function seed() {
  try {
    await sequelize.sync({ force: true }); // ⚠️ Recrée tout !

    console.log("🌱 Insertion des données de test...");

    // Admin
    await Utilisateur.create({
      nom: "Admin",
      prenom: "System",
      email: "admin@scooter.tn",
      telephone: "12345678",
      mot_de_passe: await bcrypt.hash("admin123", 10),
      role: "administrateur",
    });

    // Client test
    await Utilisateur.create({
      nom: "Khazri",
      prenom: "Wassim",
      email: "wassim@example.com",
      telephone: "87654321",
      mot_de_passe: await bcrypt.hash("123456", 10),
      role: "client",
    });

    // Trottinettes de test (Tunis)
    const positions = [
      { lat: 36.8065, lon: 10.1815 }, // Centre-ville
      { lat: 36.8008, lon: 10.18 }, // Avenue Habib Bourguiba
      { lat: 36.8123, lon: 10.195 }, // La Marsa
      { lat: 36.798, lon: 10.17 }, // Carthage
      { lat: 36.82, lon: 10.165 }, // Sidi Bou Said
    ];

    for (let i = 0; i < positions.length; i++) {
      await Trottinette.create({
        numero_serie: `TROT-${1000 + i}`,
        latitude: positions[i].lat,
        longitude: positions[i].lon,
        niveau_batterie: 60 + Math.floor(Math.random() * 40),
        statut: "disponible",
      });
    }

    // Tarif
    await Tarif.create({
      prix_deverrouillage: 1.0,
      prix_par_minute: 0.3,
    });

    console.log("✅ Données insérées avec succès !");
    console.log("");
    console.log("🔑 Comptes de test :");
    console.log("  Admin    : admin@scooter.tn / admin123");
    console.log("  Client   : wassim@example.com / 123456");
    console.log("");
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur seed:", err);
    process.exit(1);
  }
}

seed();
