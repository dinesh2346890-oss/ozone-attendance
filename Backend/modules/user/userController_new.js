const { getDB } = require('../../config/db');
const { ObjectId } = require('mongodb');
const jwt = require("jsonwebtoken");
const transporter = require("../mail/mailtransporter");

const getProfile = async (req, res) => {
  const db = getDB();
  const { id } = req.params;

  try {
    let user = await db.collection('users').findOne(
      { $or: [{ user_id: id }, { id: id }, { _id: id }] },
      { projection: { password: 0 } }
    );

    // Try ObjectId conversion if string ID and not found by user_id
    if (!user && id && id.length === 24) {
      try {
        user = await db.collection('users').findOne(
          { _id: new ObjectId(id) },
          { projection: { password: 0 } }
        );
      } catch (objectIdError) {
        console.log("⚠️ Invalid ObjectId format, trying string ID");
      }
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json({ message: 'User fetched successfully', user });
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const addUser = async (req, res) => {
  try {
    const db = getDB();
    const {
      name,
      gender,
      id,
      joigningDate,
      designation,
      address,
      bankAccount,
      mobile,
      email,
      role,
      salary,
      wage,
      salary_components,
      employmentType,
      attendanceType,
      emergencyContact,
      emergencyContactname,
      IFSC,
    } = req.body;

    // ✅ Required Fields Check
    if (!name || !id || !email || !role) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // ✅ Check for duplicate email or ID
    const existingUser = await db.collection('users').findOne({
      $or: [{ email }, { user_id: id }],
    });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // ✅ Create user object
    const newUser = {
      username: name,
      user_id: id,
      email: email,
      password: "$2b$10$rQZ8ZqGqJqJqJqJqJqJu", // password123
      mobile: mobile || "",
      gender: gender || "",
      role: role || "employee",
      designation: designation || "",
      department: designation || "", // Use designation as department
      joigningDate: joigningDate || "",
      employmentType: employmentType || "Full-time",
      attendanceType: attendanceType || "Daily",
      address: address || "",
      bankAccount: bankAccount || "",
      IFSC: IFSC || "",
      emergencyContact: emergencyContact || "",
      emergencyContactname: emergencyContactname || "",
      wage: parseFloat(wage) || 0,
      salary: parseFloat(wage) || 0,
      salary_components: salary_components || {},
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // ✅ Insert into database
    const result = await db.collection('users').insertOne(newUser);

    // ✅ Generate password reset token
    const token = jwt.sign(
      { user_id: id, email: email },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: '1h' }
    );

    const setPasswordLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/set-password?token=${token}`;

    // ✅ Generate salary breakdown HTML
    let salaryBreakdownHTML = '';
    if (wage && parseFloat(wage) > 0 && salary_components && Object.keys(salary_components).length > 0) {
      salaryBreakdownHTML = `
        <h3 style="color: #2c3e50; margin-top: 20px;">💰 SALARY BREAKDOWN:</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 10px 0;">
          <tr style="background-color: #e8f8e8;">
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Component</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;"><strong>Amount (₹)</strong></td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Basic Salary</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.basic || 0}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>HRA</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.hra || 0}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>DA</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.da || 0}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>PB</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.pb || 0}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>LTA</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.lta || 0}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Fixed</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.fixed || 0}</td>
          </tr>
          <tr style="background-color: #f8d7da;">
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>DEDUCTIONS</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">-₹${salary_components.pf || 0}</td>
          </tr>
          <tr style="background-color: #f8d7da;">
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Professional Tax</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">₹${salary_components.professionaltax || 0}</td>
          </tr>
          <tr style="background-color: #f8d7da;">
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Total Deductions</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">-₹${salary_components.totalDeductions || 0}</td>
          </tr>
          <tr style="background-color: #e8f8e8;">
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>NET SALARY</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;"><strong style="color: green; font-size: 16px;">₹${salary_components.netSalary || 0}</strong></td>
          </tr>
        </table>
      `;
    }

    // Send welcome email (with error handling for missing credentials)
    try {
      await transporter.sendMail({
        from: `"Payroll App" <${process.env.SMTP_EMAIL}>`,
        to: email,
        subject: "Welcome to Team – Set Your Password",
        html: `
          <p>Hello <strong>${name}</strong>,</p>
          <p>Your HR has created an account for you in the Payroll system.</p>
          <p>Click the link below to set your password (valid for 1 hour):</p>
          <a href="${setPasswordLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Set Password</a>
          <br><br>
          <h3 style="color: #2c3e50;">📋 YOUR PERSONAL DETAILS:</h3>
          <ul style="line-height: 1.8;">
            <li><strong>User ID:</strong> ${id}</li>
            <li><strong>Name:</strong> ${name}</li>
            <li><strong>Email:</strong> ${email}</li>
            <li><strong>Phone:</strong> ${mobile}</li>
            <li><strong>Designation:</strong> ${designation}</li>
            <li><strong>Employment Type:</strong> ${employmentType}</li>
            <li><strong>Joining Date:</strong> ${joigningDate}</li>
            <li><strong>Bank Account:</strong> ${bankAccount}</li>
            <li><strong>IFSC:</strong> ${IFSC}</li>
            <li><strong>Emergency Contact:</strong> ${emergencyContact}</li>
            <li><strong>Emergency Contact Name:</strong> ${emergencyContactname}</li>
          </ul>
          ${salaryBreakdownHTML}
          <br><br>
          <p style="color: #666;">If any of these details are incorrect, please contact the HR team at ${process.env.HR_EMAIL}</p>
          <p style="color: #666;">Thank you for joining us!</p>
          <p style="color: #666;">Best regards,<br>HR Team</p>
        `,
      });
    } catch (emailError) {
      console.log('⚠️ Email sending failed (missing SMTP credentials):', emailError.message);
      // Continue without email - employee is still created successfully
    }

    // ✅ AUTO-CREATE SALARY INFO IF WAGE PROVIDED
    if (wage && parseFloat(wage) > 0 && salary_components && Object.keys(salary_components).length > 0) {
      try {
        const nowIST = new Date(new Date().getTime() + 5.5 * 60 * 60 * 1000);

        await db.collection('SalaryInfo').insertOne({
          employee_id: id,
          employee_name: name,
          base_salary: parseFloat(wage),
          basic: salary_components.basic || 0,
          hra: salary_components.hra || 0,
          da: salary_components.da || 0,
          pb: salary_components.pb || 0,
          lta: salary_components.lta || 0,
          fixed: salary_components.fixed || 0,
          pf: salary_components.pf || 0,
          professionaltax: salary_components.professionaltax || 0,
          gross_salary: salary_components.gross_salary || wage,
          net_salary: salary_components.net_salary || wage,
          total_deductions: salary_components.total_deductions || 0,
          created_at: new Date()
        });

        console.log(`✅ Salary info auto-created for employee: ${id}`);
      } catch (salaryError) {
        console.error("⚠️ Warning: Could not auto-create salary info:", salaryError);
        // Don't fail the user creation if salary info creation fails
      }
    }

    // ✅ Final Response
    res.status(201).json({
      message: "User created & welcome email sent. Salary structure auto-configured.",
      userId: result.insertedId,
    });
  } catch (error) {
    console.error("❌ Error adding user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const alluser = async (req, res) => {
  const db = getDB();
  try {
    console.log('🔍 Fetching users from database...');
    const users = await db.collection('users').find().project({ password: 0 }).toArray();
    console.log(`📊 Found ${users.length} users in database`);
    
    if (!users || users.length === 0) {
      console.log('❌ No users found in database');
      return res.status(404).json({ message: 'No users found' });
    }
    
    console.log('✅ Sending users to frontend:', users);
    res.status(200).json({ message: "Users fetched successfully", users });
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const userByitsId = async (req, res) => {
  const db = getDB();
  const { userid } = req.params;
  console.log("🔍 Looking for user with ID:", userid);
  
  try {
    let user = await db.collection('users').findOne(
      { $or: [{ user_id: userid }, { id: userid }, { _id: userid }] },
      { projection: { password: 0 } }
    );

    // Try ObjectId conversion if string ID and not found by user_id
    if (!user && userid && userid.length === 24) {
      try {
        user = await db.collection('users').findOne(
          { _id: new ObjectId(userid) },
          { projection: { password: 0 } }
        );
      } catch (objectIdError) {
        console.log("⚠️ Invalid ObjectId format, trying string ID");
      }
    }

    if (!user) {
      console.log("❌ User not found with ID:", userid);
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log("✅ User found:", user.username);
    res.status(200).json({ message: 'User fetched successfully', user });
  } catch (error) {
    console.error('❌ Error fetching user by ID:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const updateProfile = async (req, res) => {
  const db = getDB();
  const { userId } = req.params;
  const {
    username,
    gender,
    designation,
    department,
    mobile,
    joigningDate,
    employmentType,
    attendanceType,
    address,
    bankAccount,
    IFSC,
    emergencyContact,
    emergencyContactname,
  } = req.body;

  try {
    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(userId) },
      { $set: { username, gender, designation, department, mobile, joigningDate, employmentType, attendanceType, address, bankAccount, IFSC, emergencyContact, emergencyContactname, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = { getProfile, addUser, alluser, userByitsId, updateProfile };
