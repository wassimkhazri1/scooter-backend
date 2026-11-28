const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Reservation = sequelize.define(
  "Reservation",
  {
    id_reservation: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_client: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "utilisateur",
        key: "id_utilisateur",
      },
    },
    id_trottinette: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "trottinette",
        key: "id_trottinette",
      },
    },
    date_reservation: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "en_attente",
      validate: {
        isIn: [["en_attente", "confirmee", "annulee", "terminee"]],
      },
    },
    date_expiration: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "reservation",
    timestamps: false,
  },
);

module.exports = Reservation;
