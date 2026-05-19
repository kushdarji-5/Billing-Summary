const User = require("../models/user.model");
const Plan = require("../models/plan.model");
const Subscription = require("../models/subscription.model");
const commonMessages = require("../utils/common");

const createSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate } = req.body;

    if (!userId || !planId || !startDate) {
      return res.status(400).json({
        status: 0,
        message: commonMessages.FIELDS_REQUIRED,
      });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        status: 0,
        message: commonMessages.USER_NOT_FOUND,
      });
    }

    const plan = await Plan.findByPk(planId);

    if (!plan) {
      return res.status(404).json({
        status: 0,
        message: commonMessages.PLAN_NOT_FOUND,
      });
    }

    await Subscription.update(
      {
        isActive: false,
      },
      {
        where: {
          userId,
          isActive: true,
        },
      },
    );

    const subscription = await Subscription.create({
      userId,
      planId,
      startDate,
      isActive: true,
    });

    return res.status(201).json({
      status: 1,
      message: commonMessages.SUBSCRIPTION_CREATED_SUCCESSFULLY,
      data: subscription,
    });
  } catch (error) {
    return res.status(500).json({
      status: 0,
      message: commonMessages.INTERNAL_SERVER_ERROR,
      error: error,
    });
  }
};

module.exports = {createSubscription};
