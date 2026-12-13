
import {
  registerUser,
  loginUser,
} from "./auth.service.js";

// REGISTRASI
export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: result,
    });
  } catch (error) {
    if (
      error.message === "Email atau password salah" ||
      error.message === "Akun tidak aktif"
    ) {
      error.statusCode = 401;
    }

    next(error);
  }
};
