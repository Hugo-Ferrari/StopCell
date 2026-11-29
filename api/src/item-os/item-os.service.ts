import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ItemOsRepository } from './item-os.repository';
import { ItemOsDto } from '@/type/itemOs.dto';
import { estaEncerrada } from '@/ordem-servico/status-os';
import { remocaoDeixaPagoMaiorQueTotal, subtotal } from './regras-item-os';

@Injectable()
export class ItemOsService {
  constructor(private readonly repository: ItemOsRepository) {}

  // trava a O.S. antes de validar e gravar, igual o pagamento faz.
  // assim status e total são lidos já depois de qualquer outra alteração
  async registrar(dto: ItemOsDto, cnpjEmpresa: string) {
    return this.repository.executarTransacao(async (tx) => {
      await this.repository.bloquearOs(tx, dto.numOs, cnpjEmpresa);

      const ordemServico = await this.repository.buscarOsParaItem(
        tx,
        dto.numOs,
        cnpjEmpresa,
      );
      if (!ordemServico) {
        throw new NotFoundException(
          'Ordem de serviço não encontrada para esta empresa',
        );
      }

      if (estaEncerrada(ordemServico.status)) {
        throw new BadRequestException(
          'Essa ordem de serviço já foi encerrada e não pode receber itens',
        );
      }

      return this.repository.registrar(tx, dto);
    });
  }

  async remover(idItemOs: number, cnpjEmpresa: string) {
    const referencia = await this.repository.buscarNumOsDoItem(
      idItemOs,
      cnpjEmpresa,
    );
    if (!referencia) {
      throw new NotFoundException('Item não encontrado para esta empresa');
    }

    await this.repository.executarTransacao(async (tx) => {
      await this.repository.bloquearOs(tx, referencia.numOs, cnpjEmpresa);

      // relê com a trava: o item pode ter sido removido por outra requisição
      const item = await this.repository.buscarItem(
        tx,
        idItemOs,
        referencia.numOs,
      );
      const os = await this.repository.buscarOsParaItem(
        tx,
        referencia.numOs,
        cnpjEmpresa,
      );

      if (!item || !os) {
        throw new NotFoundException('Item não encontrado para esta empresa');
      }

      if (estaEncerrada(os.status)) {
        throw new BadRequestException(
          'Não dá para remover itens de uma ordem de serviço encerrada',
        );
      }

      const totalPago = os.pagamentos.reduce(
        (soma, pagamento) => soma.plus(pagamento.valorPago ?? 0),
        new Prisma.Decimal(0),
      );

      if (
        remocaoDeixaPagoMaiorQueTotal(
          os.vlTotal,
          subtotal(item.quantidade, item.valorUnitario),
          totalPago,
        )
      ) {
        throw new BadRequestException(
          'O cliente já pagou mais do que ficaria o total sem esse item. Faça o estorno antes de remover.',
        );
      }

      await this.repository.remover(tx, idItemOs, referencia.numOs);
    });
  }

  async findByNumOs(numOs: number, cnpjEmpresa: string) {
    return await this.repository.findByNumOs(numOs, cnpjEmpresa);
  }
}
