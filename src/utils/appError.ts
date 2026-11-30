export interface ValidationErrorItem {
	field: string;
	message: string;
}

export class AppError extends Error {
	public readonly statusCode: number;
	public readonly errors?: ValidationErrorItem[];

	constructor(message: string, statusCode: number, errors?: ValidationErrorItem[]) {
		super(message);
		this.statusCode = statusCode;
		this.errors = errors;

		Object.setPrototypeOf(this, new.target.prototype);
		Error.captureStackTrace(this, this.constructor);
	}
}
