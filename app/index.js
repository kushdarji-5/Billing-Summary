const express = require("express");
const dotEnv = require("dotenv");
dotEnv.config();
const sequelize = require("./config/db");
const Plan = require("./models/plan.model");
require("./models/user.model");
require("./models/subscription.model");
require("./models/userRecord.model");
const userRoutes = require("./routes/user.routes");
const subscriptionRoutes = require("./routes/subscription.routes");
const usageRoutes = require("./routes/usage.routes");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use("/user", userRoutes);
app.use("/subscription", subscriptionRoutes);
app.use("/usage", usageRoutes);


const addPlansForFirstTime = async () => {
  const plans = await Plan.count();

  if (plans === 0) {
    await Plan.bulkCreate([
      {
        name: "Basic",
        monthlyQuotas: 10,
        extraChargePerUnit: 3,
      },
      {
        name: "Standard",
        monthlyQuotas: 50,
        extraChargePerUnit: 2,
      },
      {
        name: "Premium",
        monthlyQuotas: 100,
        extraChargePerUnit: 1,
      },
    ]);

    console.log("Default plans created");
  }
};

sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log("Database Connected");

    await addPlansForFirstTime();

    app.listen(process.env.PORT, () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log(err);
  });
