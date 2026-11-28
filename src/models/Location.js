const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Location = sequelize.define(
  "Location",
  {
    id_location: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_reservation: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "reservation",
        key: "id_reservation",
      },
    },
    date_debut: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    date_fin: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    latitude_debut: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: false,
    },
    longitude_debut: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: false,
    },
    latitude_fin: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: true,
    },
    longitude_fin: {
      type: DataTypes.DECIMAL(9, 6),
      allowNull: true,
    },
    distance_parcourue: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
      defaultValue: 0,
    },
    duree: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      comment: "Durée en minutes",
    },
  },
  {
    tableName: "location",
    timestamps: false,
  },
);

module.exports = Location;
