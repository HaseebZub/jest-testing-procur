const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Bid = sequelize.define("Bid", {
  amount: { type: DataTypes.DECIMAL, allowNull: false },
  deliveryTime: { type: DataTypes.INTEGER, allowNull: false },
  comments: DataTypes.TEXT,
  status: { type: DataTypes.STRING, defaultValue: "submitted" },
  score: { type: DataTypes.FLOAT }
});

module.exports = Bid;
