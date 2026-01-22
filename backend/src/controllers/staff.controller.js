import Staff from "../model/Staff.model.js";
import User from "../model/User.model.js";
import bcrypt from "bcryptjs";

/**
 * @desc    Admin creates a staff member
 * @route   POST /api/staff
 * @access  Private/Admin
 */
export const createStaff = async (req, res) => {
  try {
    const { name, email, password, department, salary } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create user with role based on department
    const user = await User.create({
      name,
      email,
      password,
      role: department, // "manager" or "receptionist"
    });

    // Create staff profile
    const staff = await Staff.create({
      user: user._id,
      department,
      salary,
    });

    res.status(201).json({
      success: true,
      staff: {
        id: staff._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: staff.department,
        salary: staff.salary,
        joinedDate: staff.joinedDate,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all staff members
 * @route   GET /api/staff
 * @access  Private/Admin
 */
export const getAllStaff = async (req, res) => {
  try {
    const staff = await Staff.find()
      .populate("user", "name email role");

    res.json({ success: true, staff });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get staff by ID
 * @route   GET /api/staff/:id
 * @access  Private/Admin
 */
export const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id)
      .populate("user", "name email role");

    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    res.json({ success: true, staff });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update staff details
 * @route   PUT /api/staff/:id
 * @access  Private/Admin
 */
export const updateStaff = async (req, res) => {
  try {
    const { department, salary } = req.body;

    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    if (department) staff.department = department;
    if (salary) staff.salary = salary;

    const updatedStaff = await staff.save();

    res.json({ success: true, staff: updatedStaff });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete staff (and linked user)
 * @route   DELETE /api/staff/:id
 * @access  Private/Admin
 */
export const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    // Remove linked user
    await User.findByIdAndDelete(staff.user);

    await staff.deleteOne();

    res.json({ success: true, message: "Staff member removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
