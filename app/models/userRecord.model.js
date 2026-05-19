const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = require("./user.model");

const UserRecord = sequelize.define(
  "UserRecord",
  {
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
    action: { type: DataTypes.STRING },
    usedUnits: { type: DataTypes.INTEGER },
  },
  {
    timestamps: true,
  },
);

User.hasMany(UserRecord, {
  foreignKey: "userId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

UserRecord.belongsTo(User, { foreignKey: "userId" });

module.exports = UserRecord;
