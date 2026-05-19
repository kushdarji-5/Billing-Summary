const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./user.model");
const Plan = require("./plan.model");

const Subscription = sequelize.define("Subscription", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Users",
      key: "id",
    },
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  },
  planId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "Plans",
      key: "id",
    },
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

User.hasMany(Subscription, {
  foreignKey: "userId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Plan.hasMany(Subscription, {
  foreignKey: "planId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Subscription.belongsTo(User, { foreignKey: "userId" });
Subscription.belongsTo(Plan, { foreignKey: "planId" });

module.exports = Subscription;
