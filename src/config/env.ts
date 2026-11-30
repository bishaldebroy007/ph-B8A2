import dotenv from "dotenv";

dotenv.config();

export const ENV = {
	PORT: process.env.PORT || 5000,
	DATABASE_URL: process.env.DATABASE_URL || "",
	JWT_SECRET: process.env.JWT_SECRET || "fallback_secret_dev_only",
	JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPRESS_IN || "7d",
};
