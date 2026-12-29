import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthRateLimitGuard } from './auth-rate-limit.guard';
import { LimiteTentativaStore } from './limite-tentativa.store';
import { EmpresaRepository } from '../enterprise/enterprise.repository';
import { UsuarioRepository } from '../user/user.repository';
import { MailModule } from '../mail/mail.module';


@Module({
  imports: [
    MailModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: '8h',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRateLimitGuard,
    LimiteTentativaStore,
    EmpresaRepository,
    UsuarioRepository,
  ],
  exports: [AuthService],
})
export class AuthModule {}