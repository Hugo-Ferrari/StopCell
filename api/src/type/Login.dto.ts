import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { NormalizarEmail } from './normalizar-email';
export class LoginDto{

    @NormalizarEmail()
    @IsEmail()
    @IsNotEmpty()
    emailUsuario: string =''

    @IsString()
    @IsNotEmpty()
    senha: string=''

    @IsOptional()
    @IsBoolean()
    lembrar?: boolean
}
