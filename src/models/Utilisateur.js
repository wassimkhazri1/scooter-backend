const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Utilisateur = sequelize.define(
  "Utilisateur",
  {
    id_utilisateur: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nom: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    prenom: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    mot_de_passe: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    telephone: {
      type: DataTypes.STRING(8),
      allowNull: false,
      validate: {
        isNumeric: true,
        len: [8, 8],
      },
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "client",
      validate: {
        isIn: [["client", "administrateur"]],
      },
    },
    date_creation: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "utilisateur",
    timestamps: false,
  },
);

module.exports = Utilisateur;
