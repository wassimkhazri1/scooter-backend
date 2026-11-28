const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Paiement = sequelize.define(
  "Paiement",
  {
    id_paiement: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_location: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "location",
        key: "id_location",
      },
    },
    montant: {
      type: DataTypes.DECIMAL(8, 3),
      allowNull: false,
    },
    date_paiement: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    moyen_paiement: {
      type: DataTypes.STRING(30),
      allowNull: false,
      validate: {
        isIn: [["carte_bancaire", "portefeuille_electronique"]],
      },
    },
    statut_transaction: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "en_attente",
      validate: {
        isIn: [["en_attente", "accepte", "refuse"]],
      },
    },
  },
  {
    tableName: "paiement",
    timestamps: false,
  },
);

module.exports = Paiement;
