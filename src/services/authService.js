const { supabase } = require("../config/supabaseClient");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/**
 * Login user logic
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} { token, user }
 */
async function loginUser(email, password) {
  // 1. Fetch User
  const { data: user, error } = await supabase
    .from("users")
    .select("id, email, password, name, role, batch_id, user_source_id")
    .eq("email", email)
    .limit(1)
    .single();

  if (error || !user) {
    if (error) console.error("Login DB Error:", error);
    console.error("User not found for email:", email);
    throw { code: "INVALID_CREDENTIALS", message: "Invalid credentials." };
  }

  console.log("User found:", { email: user.email, role: user.role });

  // 2. Check Password
  console.log("Comparing password...");
  const ok = await bcrypt.compare(password, user.password);
  console.log("Password match:", ok);
  
  if (!ok) {
    console.error("Password mismatch for user:", email);
    throw { code: "INVALID_CREDENTIALS", message: "Invalid credentials." };
  }

  // 3. Check JWT Secret
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw { code: "JWT_SECRET_MISSING", message: "Server configuration error." };
  }

  // 4. Generate Token
  const token = jwt.sign(
    { userId: user.id, role: user.role, name: user.name },
    secret,
    { expiresIn: "8h" }
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      users_source_id: user.user_source_id || null, // Return as users_source_id to match API contract
    },
  };
}

/**
 * Register user logic
 * @param {object} userData { email, password, name, batch_id, role }
 * @returns {Promise<object>} { user }
 */
async function registerUser({ email, password, name, batch_id, role }) {
  // 1. Check if email already exists
  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("email", email)
    .limit(1)
    .maybeSingle();

  if (existing && existing.id) {
    throw { code: "EMAIL_ALREADY_EXISTS", message: "Email already registered." };
  }

  // 2. Hash Password
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);
  const hash = await bcrypt.hash(password, saltRounds);

  // 3. Validate batch_id exists
  if (batch_id) {
    const { data: batch } = await supabase
      .from("batches")
      .select("id")
      .eq("id", batch_id)
      .maybeSingle();

    if (!batch) {
      throw { code: "INVALID_BATCH", message: "Invalid batch ID." };
    }
  }

  // 4. Insert User
  const payload = {
    email,
    password: hash,
    name,
    role: role ? role.toLowerCase() : "student",
    batch_id: batch_id || null,
    created_at: new Date().toISOString(),
  };

  const { data: user, error } = await supabase
    .from("users")
    .insert(payload)
    .select("id, email, name, role, batch_id")
    .single();

  if (error) {
    console.error("Register DB Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to register user." };
  }

  return { user };
}

module.exports = {
  loginUser,
  registerUser,
};
