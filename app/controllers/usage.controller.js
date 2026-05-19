const { Op } = require("sequelize");

const UserRecord = require("../models/userRecord.model");
const Subscription = require("../models/subscription.model");
const Plan = require("../models/plan.model");
const { getCurrentMonthRange } = require("../utils/getMonth");
const commonMessages = require("../utils/common");

const createUsage = async (req, res) => {
  try {
    const { userId, action, usedUnits } = req.body;

    if (!userId || !action || !usedUnits) {
      return res.status(400).json({
        status: 0,
        message: commonMessages.FIELDS_REQUIRED,
      });
    }

    const activeSubscription = await Subscription.findOne({
      where: {
        userId,
        isActive: true,
      },
    });

    if (!activeSubscription) {
      return res.status(400).json({
        status: 0,
        message: commonMessages.NO_ACTIVE_SUBSCRIPTION,
      });
    }

    const usage = await UserRecord.create({
      userId,
      action,
      usedUnits,
    });

    return res.status(201).json({
      status: 1,
      message: commonMessages.USAGE_RECORDED_SUCCESSFULLY,
      data: usage,
    });
  } catch (error) {
    return res.status(500).json({
      status: 0,
      message: commonMessages.INTERNAL_SERVER_ERROR,
      error: error,
    });
  }
};


const getCurrentUsage = async (req, res) => {
  try {
    const userId = req.params.id;

    // ACTIVE SUBSCRIPTION
    const activeSubscription = await Subscription.findOne({
      where: {
        userId,
        isActive: true,
      },
      include: [
        {
          model: Plan,
        },
      ],
    });

    if (!activeSubscription) {
      return res.status(404).json({
        status: 0,
        message: commonMessages.NO_ACTIVE_SUBSCRIPTION,
      });
    }

    const { startDate, endDate } = getCurrentMonthRange();

    const totalUnitsUsed =
      (await UserRecord.sum("usedUnits", {
        where: {
          userId,
          createdAt: {
            [Op.between]: [startDate, endDate],
          },
        },
      })) || 0;

    const monthlyQuota = activeSubscription.Plan.monthlyQuotas;

    const remainingUnits = monthlyQuota - totalUnitsUsed;

    return res.status(200).json({
      status: 1,
      message: commonMessages.CURRENT_USAGE_FETCHED_SUCCESSFULLY,
      data: {
        totalUnitsUsed,
        remainingUnits: remainingUnits > 0 ? remainingUnits : 0,
        activePlan: activeSubscription.Plan,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: 0,
      message: commonMessages.INTERNAL_SERVER_ERROR,
      error: error,
    });
  }
};


const getBillingSummary = async (req, res) => {
  try {
    const userId = req.params.id;

    const activeSubscription = await Subscription.findOne({
      where: {
        userId,
        isActive: true,
      },
      include: [
        {
          model: Plan,
        },
      ],
    });

    if (!activeSubscription) {
      return res.status(404).json({
        status: 0,
        message: commonMessages.NO_ACTIVE_SUBSCRIPTION,
      });
    }

    const { startDate, endDate } = getCurrentMonthRange();

    const totalUsage =
      (await UserRecord.sum("usedUnits", {
        where: {
          userId,
          createdAt: {
            [Op.between]: [startDate, endDate],
          },
        },
      })) || 0;

    const quota = activeSubscription.Plan.monthlyQuotas;

    let extraUnits = 0;
    let extraCharges = 0;

    if (totalUsage > quota) {
      extraUnits = totalUsage - quota;

      extraCharges =
        extraUnits * parseFloat(activeSubscription.Plan.extraChargePerUnit);
    }

    return res.status(200).json({
      status: 1,
      message: commonMessages.BILLING_SUMMARY_FETCHED_SUCCESSFULLY,
      data: {
        totalUsage,
        planQuota: quota,
        extraUnits,
        extraCharges: Number(extraCharges).toFixed(2),
        activePlan: activeSubscription.Plan,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: 0,
      message: commonMessages.INTERNAL_SERVER_ERROR,
      error: error,
    });
  }
};

module.exports = {
  createUsage,
  getCurrentUsage,
  getBillingSummary,
};
