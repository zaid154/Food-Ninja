const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const { getJwtSecret, getCookieOptions } = require("../middleware/securityMiddleware");
const { EMAIL_REGEX, sendServerError, validateObjectId } = require("../utils/controllerHelpers");

const toUserDto = (u) => ({
  id: u._id, _id: u._id, name: u.name, email: u.email, role: u.role,
  isBlocked: Boolean(u.isBlocked), phone: u.phone || "", address: u.address || "",
  savedAddresses: Array.isArray(u.savedAddresses) ? u.savedAddresses : [],
});

const signToken = (u) => jwt.sign({ id: String(u._id), role: u.role }, getJwtSecret(), { algorithm: "HS256", expiresIn: "7d" });

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Name, email, and password must be valid text values." });
    }
    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();
    if (cleanName.length < 2 || cleanName.length > 80) return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 120) return res.status(400).json({ message: "Please provide a valid email address." });
    if (password.length < 6 || password.length > 128) return res.status(400).json({ message: "Password must be between 6 and 128 characters long." });
    if (await User.findOne({ email: cleanEmail })) return res.status(400).json({ message: "An account with this email already exists." });

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: await bcrypt.hash(password, 12),
      phone: typeof phone === "string" ? phone.trim().slice(0, 20) : "",
      role: "user", // Always force non-admin role on public signup
      isBlocked: false,
    });
    const token = signToken(user);
    res.cookie("fn_token", token, getCookieOptions(false));
    return res.status(201).json({ message: "User registered successfully!", token, user: toUserDto(user) });
  } catch (err) {
    return sendServerError(res, "Registration failed", err);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Valid email and password strings are required." });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    const match = user?.password?.startsWith("$2") && await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid email or password." });
    if (user.isBlocked) return res.status(403).json({ message: "This account is blocked. Please contact the restaurant for help." });

    const token = signToken(user);
    res.cookie("fn_token", token, getCookieOptions(false));
    return res.json({ message: "Login successful!", token, user: toUserDto(user) });
  } catch (err) {
    return sendServerError(res, "Login failed", err);
  }
};

const getMe = (req, res) => res.json({ success: true, user: toUserDto(req.user) });

const logout = (_req, res) => {
  res.clearCookie("fn_token", getCookieOptions(true));
  return res.json({ success: true, message: "Logged out successfully." });
};

const getUsers = async (_req, res) => {
  try {
    return res.json({ users: await User.find().sort({ createdAt: -1 }) });
  } catch (err) {
    return sendServerError(res, "Failed to fetch users", err);
  }
};

const updateUserBlockStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body || {};
    if (!validateObjectId(id, res, "Invalid customer ID.")) return;
    if (typeof isBlocked !== "boolean") return res.status(400).json({ message: "isBlocked must be true or false." });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "Customer not found." });
    if (user.role === "admin" || String(user._id) === String(req.user._id)) {
      return res.status(403).json({ message: "Admin accounts cannot be blocked." });
    }
    user.isBlocked = isBlocked;
    await user.save();
    return res.json({ message: isBlocked ? "Customer blocked successfully." : "Customer unblocked successfully.", user: toUserDto(user) });
  } catch (err) {
    return sendServerError(res, "Failed to update customer status", err);
  }
};

const updateMyAddress = async (req, res) => {
  try {
    const { name, phone, house, street, landmark, city, pincode } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanPhone = typeof phone === "string" ? phone.replace(/\D/g, "") : "";
    const cleanHouse = typeof house === "string" ? house.trim() : "";
    const cleanStreet = typeof street === "string" ? street.trim() : "";
    const cleanLandmark = typeof landmark === "string" ? landmark.trim() : "";
    const cleanCity = typeof city === "string" ? city.trim() : "";
    const cleanPincode = typeof pincode === "string" ? pincode.trim() : "";

    if (cleanName.length < 3) return res.status(400).json({ message: "Please enter a valid full name (minimum 3 letters)." });
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) return res.status(400).json({ message: "Please enter a valid 10-digit mobile number." });
    if (cleanHouse.length < 2) return res.status(400).json({ message: "Please enter Flat / House / Building details." });
    if (cleanStreet.length < 4) return res.status(400).json({ message: "Please enter Street / Area / Locality." });
    if (cleanCity.length < 3) return res.status(400).json({ message: "Please enter a valid City name." });
    if (!/^[1-9][0-9]{5}$/.test(cleanPincode)) return res.status(400).json({ message: "Please enter a valid 6-digit PIN code." });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const formattedAddress = `${cleanHouse}, ${cleanStreet}${cleanLandmark ? `, Near ${cleanLandmark}` : ""}, ${cleanCity} - ${cleanPincode}`;
    const newEntry = {
      name: cleanName,
      phone: cleanPhone,
      house: cleanHouse,
      street: cleanStreet,
      landmark: cleanLandmark,
      city: cleanCity,
      pincode: cleanPincode,
      label: `${cleanHouse}, ${cleanStreet}, ${cleanCity}`,
    };

    const existing = Array.isArray(user.savedAddresses) ? user.savedAddresses : [];
    const filtered = existing.filter(
      (addr) => !(addr.house === newEntry.house && addr.street === newEntry.street && addr.pincode === newEntry.pincode)
    );
    user.savedAddresses = [...filtered, newEntry].slice(-5);
    user.address = formattedAddress;
    if (!user.phone) user.phone = cleanPhone;

    await user.save();
    return res.json({ success: true, message: "Address saved to your account.", user: toUserDto(user) });
  } catch (err) {
    return sendServerError(res, "Failed to save address", err);
  }
};

module.exports = { register, login, getMe, logout, getUsers, updateUserBlockStatus, updateMyAddress };
