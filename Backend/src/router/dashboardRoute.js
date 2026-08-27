const express = require("express");

const dashBoardRouter = express.Router();

const authmiddleware  = require('../middleware/userMiddleware');

const { getDashboard} = require("../controllers/dashboardController");

dashBoardRouter.get("/", authmiddleware, getDashboard);

module.exports = dashBoardRouter;