const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Trottinette = sequelize.define(
  "Trottinette",
  {
    id_trottinette: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    numero_serie: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: false,
      defaultValue: 0,
    },
    longitude: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: false,
      defaultValue: 0,
    },
    niveau_batterie: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 100,
      validate: {
        min: 0,
        max: 100,
      },
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "disponible",
      validate: {
        isIn: [
          [
            "disponible",
            "reservee",
            "en_location",
            "maintenance",
            "hors_service",
          ],
        ],
      },
    },
    date_mise_en_service: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "trottinette",
    timestamps: false,
  },
);

module.exports = Trottinette;
