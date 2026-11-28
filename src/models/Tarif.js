const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Tarif = sequelize.define(
  "Tarif",
  {
    id_tarif: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    prix_deverrouillage: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false,
      defaultValue: 1.0,
    },
    prix_par_minute: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false,
      defaultValue: 0.3,
    },
    date_application: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "tarif",
    timestamps: false,
  },
);

module.exports = Tarif;
