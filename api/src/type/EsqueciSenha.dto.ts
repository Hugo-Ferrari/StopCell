import { IsEmail, IsNotEmpty } from 'class-validator';
import { NormalizarEmail } from './normalizar-email';

export class EsqueciSenhaDto {
  @NormalizarEmail()
  @IsEmail()
  @IsNotEmpty()
  email: string = '';
}
