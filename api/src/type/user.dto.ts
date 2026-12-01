import { IsEmail, IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';
import { NormalizarEmail } from '@/type/normalizar-email';

export class UsuarioCadastroDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string = "";

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  login: string = "";

  @NormalizarEmail()
  @IsEmail()
  @MaxLength(100)
  emailUsuario: string = "";

  @MinLength(6) // senha com no minimo 6 digitos
  @IsString()
  @IsNotEmpty()
  senha: string = "";
}