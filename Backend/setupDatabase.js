const { MongoClient } = require("mongodb");
require("dotenv").config({ path: "./.env" });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function setupDatabase() {
  const client = new MongoClient(mongoURI);
  await client.connect();
  const db = client.db(dbName);
  
  console.log("🔧 Setting up complete database structure...");

  try {
    // 1. Create users collection with sample employees
    console.log("📝 Creating users collection...");
    
    const users = [
      {
        username: "Admin User",
        user_id: "ADMIN001",
        email: "admin@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "1234567890",
        gender: "Male",
        role: "admin",
        designation: "System Administrator",
        department: "Administration",
        joigningDate: "2024-01-01",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "123 Admin Street",
        bankAccount: "1234567890123456",
        IFSC: "BANK0001234",
        emergencyContact: "9876543211",
        emergencyContactname: "Emergency Contact",
        wage: 80000,
        salary: 80000,
        salary_components: {
          basic: 48000,
          hra: 24000,
          da: 8000,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 8000,
          professionaltax: 200,
          gross_salary: 80000,
          net_salary: 71800,
          total_deductions: 8200
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "HR Manager",
        user_id: "HR001",
        email: "hr@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543210",
        gender: "Female",
        role: "hr",
        designation: "HR Manager",
        department: "Human Resources",
        joigningDate: "2024-01-05",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "456 HR Street",
        bankAccount: "2345678901234567",
        IFSC: "BANK0001234",
        emergencyContact: "9876543212",
        emergencyContactname: "HR Emergency",
        wage: 60000,
        salary: 60000,
        salary_components: {
          basic: 36000,
          hra: 18000,
          da: 6000,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 6000,
          professionaltax: 200,
          gross_salary: 60000,
          net_salary: 53800,
          total_deductions: 6200
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "John Employee",
        user_id: "EMP001",
        email: "john@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543211",
        gender: "Male",
        role: "employee",
        designation: "Software Developer",
        department: "Engineering",
        joigningDate: "2024-01-15",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "789 Employee Street",
        bankAccount: "3456789012345678",
        IFSC: "BANK0001234",
        emergencyContact: "9876543213",
        emergencyContactname: "Jane Doe",
        wage: 45000,
        salary: 45000,
        salary_components: {
          basic: 27000,
          hra: 13500,
          da: 4500,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 4500,
          professionaltax: 200,
          gross_salary: 45000,
          net_salary: 40300,
          total_deductions: 4700
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "Jane Smith",
        user_id: "EMP002",
        email: "jane@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543212",
        gender: "Female",
        role: "employee",
        designation: "UX Designer",
        department: "Design",
        joigningDate: "2024-01-20",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "890 Designer Street",
        bankAccount: "4567890123456789",
        IFSC: "BANK0001234",
        emergencyContact: "9876543214",
        emergencyContactname: "John Smith",
        wage: 40000,
        salary: 40000,
        salary_components: {
          basic: 24000,
          hra: 12000,
          da: 4000,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 4000,
          professionaltax: 200,
          gross_salary: 40000,
          net_salary: 35800,
          total_deductions: 4200
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "Mike Johnson",
        user_id: "EMP003",
        email: "mike@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543213",
        gender: "Male",
        role: "employee",
        designation: "Project Manager",
        department: "Management",
        joigningDate: "2024-01-25",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "901 Manager Street",
        bankAccount: "5678901234567890",
        IFSC: "BANK0001234",
        emergencyContact: "9876543215",
        emergencyContactname: "Sarah Johnson",
        wage: 55000,
        salary: 55000,
        salary_components: {
          basic: 33000,
          hra: 16500,
          da: 5500,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 5500,
          professionaltax: 200,
          gross_salary: 55000,
          net_salary: 49300,
          total_deductions: 5700
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "Sarah Wilson",
        user_id: "EMP004",
        email: "sarah@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543214",
        gender: "Female",
        role: "employee",
        designation: "Marketing Manager",
        department: "Marketing",
        joigningDate: "2024-02-01",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "234 Marketing Street",
        bankAccount: "6789012345678901",
        IFSC: "BANK0001234",
        emergencyContact: "9876543216",
        emergencyContactname: "Tom Wilson",
        wage: 50000,
        salary: 50000,
        salary_components: {
          basic: 30000,
          hra: 15000,
          da: 5000,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 5000,
          professionaltax: 200,
          gross_salary: 50000,
          net_salary: 44800,
          total_deductions: 5200
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: "David Brown",
        user_id: "EMP005",
        email: "david@company.com",
        password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJqJu", // password123
        mobile: "9876543215",
        gender: "Male",
        role: "employee",
        designation: "Sales Executive",
        department: "Sales",
        joigningDate: "2024-02-10",
        employmentType: "Full-time",
        attendanceType: "Daily",
        address: "567 Sales Street",
        bankAccount: "7890123456789012",
        IFSC: "BANK0001234",
        emergencyContact: "9876543217",
        emergencyContactname: "Mary Brown",
        wage: 48000,
        salary: 48000,
        salary_components: {
          basic: 28800,
          hra: 14400,
          da: 4800,
          pb: 0,
          lta: 0,
          fixed: 0,
          pf: 4800,
          professionaltax: 200,
          gross_salary: 48000,
          net_salary: 43000,
          total_deductions: 5000
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // Clear existing users and insert new ones
    await db.collection("users").deleteMany({});
    const userResult = await db.collection("users").insertMany(users);
    console.log(`✅ Created ${userResult.insertedCount} users`);

    // 2. Create SalaryInfo collection
    console.log("💰 Creating SalaryInfo collection...");
    
    const salaryInfo = users.map(user => ({
      employee_id: user.user_id,
      employee_name: user.username,
      base_salary: user.wage,
      basic: user.salary_components.basic,
      hra: user.salary_components.hra,
      da: user.salary_components.da,
      pb: user.salary_components.pb,
      lta: user.salary_components.lta,
      fixed: user.salary_components.fixed,
      pf: user.salary_components.pf,
      professionaltax: user.salary_components.professionaltax,
      gross_salary: user.salary_components.gross_salary,
      net_salary: user.salary_components.net_salary,
      total_deductions: user.salary_components.total_deductions,
      created_at: new Date()
    }));

    await db.collection("SalaryInfo").deleteMany({});
    const salaryResult = await db.collection("SalaryInfo").insertMany(salaryInfo);
    console.log(`✅ Created ${salaryResult.insertedCount} salary records`);

    // 3. Create sample attendance data
    console.log("📊 Creating attendance records...");
    
    const attendanceRecords = [];
    const today = new Date();
    
    users.forEach(user => {
      // Create attendance for last 30 days
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        // Random attendance status
        const statuses = ['Present', 'Present', 'Present', 'Present', 'Late', 'Absent']; // 80% present
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        attendanceRecords.push({
          user_id: user.user_id,
          id: user.user_id,
          date: dateStr,
          status: status,
          checkIn: status === 'Present' || status === 'Late' ? '09:00' : null,
          checkOut: status === 'Present' ? '18:00' : null,
          workingHours: status === 'Present' ? 9 : status === 'Late' ? 8 : 0,
          createdAt: new Date()
        });
      }
    });

    await db.collection("Attendance").deleteMany({});
    const attendanceResult = await db.collection("Attendance").insertMany(attendanceRecords);
    console.log(`✅ Created ${attendanceResult.insertedCount} attendance records`);

    // 4. Create sample leave requests
    console.log("📝 Creating leave requests...");
    
    const leaveRequests = [
      {
        user_id: "EMP001",
        user_name: "John Employee",
        leaveType: "Sick Leave",
        startDate: "2024-02-01",
        endDate: "2024-02-02",
        reason: "Medical emergency",
        status: "Approved",
        appliedAt: new Date('2024-01-28')
      },
      {
        user_id: "EMP002",
        user_name: "Jane Smith",
        leaveType: "Casual Leave",
        startDate: "2024-02-05",
        endDate: "2024-02-06",
        reason: "Personal work",
        status: "Pending",
        appliedAt: new Date('2024-01-30')
      },
      {
        user_id: "EMP003",
        user_name: "Mike Johnson",
        leaveType: "Annual Leave",
        startDate: "2024-02-10",
        endDate: "2024-02-15",
        reason: "Family vacation",
        status: "Approved",
        appliedAt: new Date('2024-02-01')
      }
    ];

    await db.collection("leaves").deleteMany({});
    const leaveResult = await db.collection("leaves").insertMany(leaveRequests);
    console.log(`✅ Created ${leaveResult.insertedCount} leave requests`);

    // 5. Create holidays
    console.log("📅 Creating holidays...");
    
    const holidays = [
      {
        date: "2024-01-26",
        reason: "Republic Day",
        type: "National Holiday"
      },
      {
        date: "2024-02-14",
        reason: "Valentine's Day",
        type: "Optional Holiday"
      },
      {
        date: "2024-03-08",
        reason: "Holi",
        type: "Festival Holiday"
      },
      {
        date: "2024-08-15",
        reason: "Independence Day",
        type: "National Holiday"
      },
      {
        date: "2024-10-02",
        reason: "Gandhi Jayanti",
        type: "National Holiday"
      },
      {
        date: "2024-12-25",
        reason: "Christmas",
        type: "National Holiday"
      }
    ];

    await db.collection("Holidays").deleteMany({});
    const holidayResult = await db.collection("Holidays").insertMany(holidays);
    console.log(`✅ Created ${holidayResult.insertedCount} holidays`);

    // 6. Create global salary structure
    console.log("💼 Creating global salary structure...");
    
    const salaryStructure = {
      components: {
        basic: { percentage: 60, description: "Basic Salary" },
        hra: { percentage: 30, description: "House Rent Allowance" },
        da: { percentage: 10, description: "Dearness Allowance" },
        pb: { percentage: 0, description: "Performance Bonus" },
        lta: { percentage: 0, description: "Leave Travel Allowance" },
        fixed: { percentage: 0, description: "Fixed Allowance" }
      },
      deductions: {
        pf: { percentage: 5, description: "Provident Fund (Employee)" },
        professionaltax: { fixed: 200, description: "Professional Tax" }
      },
      created_at: new Date(),
      updated_at: new Date()
    };

    await db.collection("globalSalaryStructure").deleteMany({});
    await db.collection("globalSalaryStructure").insertOne(salaryStructure);
    console.log("✅ Created global salary structure");

    console.log("\n🎉 Database setup completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`- Users: ${userResult.insertedCount}`);
    console.log(`- Salary Records: ${salaryResult.insertedCount}`);
    console.log(`- Attendance Records: ${attendanceResult.insertedCount}`);
    console.log(`- Leave Requests: ${leaveResult.insertedCount}`);
    console.log(`- Holidays: ${holidayResult.insertedCount}`);
    console.log(`- Salary Structure: 1`);
    
    console.log("\n🔑 Login Credentials:");
    console.log("- Admin: ADMIN001 / password123");
    console.log("- HR: HR001 / password123");
    console.log("- Employee: EMP001 / password123");
    console.log("- Employee: EMP002 / password123");
    console.log("- Employee: EMP003 / password123");

  } catch (error) {
    console.error("❌ Error setting up database:", error);
  } finally {
    await client.close();
  }
}

setupDatabase().catch(console.error);
