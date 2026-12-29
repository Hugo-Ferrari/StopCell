import { EmpresaDto } from './enterprise.dto';
import { UsuarioCadastroDto } from './user.dto';
import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';

export class CadastroDto {
  @ValidateNested()
  @Type(() => EmpresaDto)
  empresa!: EmpresaDto;

  @ValidateNested()
  @Type(() => UsuarioCadastroDto)
  usuario!: UsuarioCadastroDto;
}
