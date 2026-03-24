const { MongoClient } = require("mongodb");
require("dotenv").config({ path: "./.env" });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function checkDatabase() {
  const client = new MongoClient(mongoURI);
  await client.connect();
  const db = client.db(dbName);
  
  console.log("🔍 Checking database contents...\n");

  try {
    // Check users collection
    const users = await db.collection("users").find({}).toArray();
    console.log(`👥 Users Collection: ${users.length} records`);
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.username} (${user.user_id}) - ${user.role}`);
    });

    // Check SalaryInfo collection
    const salaryInfo = await db.collection("SalaryInfo").find({}).toArray();
    console.log(`\n💰 SalaryInfo Collection: ${salaryInfo.length} records`);
    salaryInfo.forEach((salary, index) => {
      console.log(`  ${index + 1}. ${salary.employee_name} (${salary.employee_id}) - ₹${salary.base_salary}`);
    });

    // Check Attendance collection
    const attendance = await db.collection("Attendance").find({}).toArray();
    console.log(`\n📊 Attendance Collection: ${attendance.length} records`);
    console.log(`  Latest 5 records:`);
    attendance.slice(-5).forEach((record, index) => {
      console.log(`  ${index + 1}. ${record.user_id} - ${record.date} - ${record.status}`);
    });

    // Check leaves collection
    const leaves = await db.collection("leaves").find({}).toArray();
    console.log(`\n📝 Leaves Collection: ${leaves.length} records`);
    leaves.forEach((leave, index) => {
      console.log(`  ${index + 1}. ${leave.user_name} - ${leave.leaveType} - ${leave.status}`);
    });

    // Check holidays collection
    const holidays = await db.collection("Holidays").find({}).toArray();
    console.log(`\n📅 Holidays Collection: ${holidays.length} records`);
    holidays.forEach((holiday, index) => {
      console.log(`  ${index + 1}. ${holiday.date} - ${holiday.reason}`);
    });

    console.log("\n🎯 Summary:");
    console.log(`- Total Users: ${users.length}`);
    console.log(`- Total Salary Records: ${salaryInfo.length}`);
    console.log(`- Total Attendance Records: ${attendance.length}`);
    console.log(`- Total Leave Requests: ${leaves.length}`);
    console.log(`- Total Holidays: ${holidays.length}`);

  } catch (error) {
    console.error("❌ Error checking database:", error);
  } finally {
    await client.close();
  }
}

checkDatabase().catch(console.error);
