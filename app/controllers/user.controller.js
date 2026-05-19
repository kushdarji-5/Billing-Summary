const User = require("../models/user.model");
const commonMessages = require("../utils/common");

// CREATE USER
const createUser = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        status: 0,
        message: commonMessages.FIELDS_REQUIRED,
      });
    }

    const user = await User.create({
      name,
    });

    return res.status(201).json({
      status: 1,
      message: commonMessages.USER_CREATED_SUCCESSFULLY,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      status: 0,
      message: commonMessages.INTERNAL_SERVER_ERROR,
      error: error,
    });
  }
};

module.exports = {createUser};
