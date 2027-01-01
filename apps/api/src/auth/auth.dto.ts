import { signInSchema, signUpSchema, userSchema } from '@skilltree/domain';
import { createZodDto } from 'nestjs-zod';

export class SignUpDto extends createZodDto(signUpSchema) {}
export class SignInDto extends createZodDto(signInSchema) {}
export class UserDto extends createZodDto(userSchema) {}
