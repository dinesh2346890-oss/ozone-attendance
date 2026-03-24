const express = require("express");
const{GenerateSlip,Addsalaryinfo,Updatesalaryinfo,usersalarybyitsid,directUpdateSalaryInfo}=require('./payrollcontroller')

const router = express.Router();

router.post("/Generate",GenerateSlip)
router.post("/usersalaryinfo/add",Addsalaryinfo)
router.put("/usersalaryinfo/update",Updatesalaryinfo)
router.post("/usersalaryinfo/direct-update",directUpdateSalaryInfo)
router.get("/usersalaryinfo/:id",usersalarybyitsid)

module.exports = router;