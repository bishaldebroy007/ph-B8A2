import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ENV } from "../../config/env.js";
import { AppError } from "../../utils/appError.js";
import { authRepository, UserWithoutPassword } from "./auth.repository.js";
import { LoginInput, SignupInput } from "./auth.validation.js";

const SALT_ROUNDS = 10;

export interface LoginResult {
	token: string;
	user: {
		id: number;
		name: string;
		email: string;
		role: string;
	};
}

export class AuthService {
	async signup(input: SignupInput): Promise<UserWithoutPassword> {
		const existingUser = await authRepository.findByEmail(input.email);
		if (existingUser) {
			throw new AppError("Email already registered", 409);
		}

		const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

		const newUser = await authRepository.createUser({
			name: input.name,
			email: input.email,
			passwordHash,
			role: input.role || "attendee",
		});

		return newUser;
	}

	async login(input: LoginInput): Promise<LoginResult> {
		const user = await authRepository.findByEmail(input.email);
		if (!user) {
			throw new AppError("Invalid email or password", 401);
		}

		const isPasswordValid = await bcrypt.compare(input.password, user.password);
		if (!isPasswordValid) {
			throw new AppError("Invalid email or password", 401);
		}

		const token = jwt.sign(
			{
				id: user.id,
				role: user.role,
			},
			ENV.JWT_SECRET,
			{
				expiresIn: ENV.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
			}
		);

		return {
			token,
			user: {
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		};
	}
}

export const authService = new AuthService();
