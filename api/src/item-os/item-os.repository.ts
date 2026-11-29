import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { ItemOsDto } from '@/type/itemOs.dto';
import { subtotal } from './regras-item-os';

type Transacao = Prisma.TransactionClient;

@Injectable()
export class ItemOsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // tudo que mexe nos itens roda aqui dentro, com a O.S. travada (bloquearOs).
  // sem isso, duas requisições juntas recalculam o total em cima de dados
  // velhos e uma sobrescreve a outra
  executarTransacao<T>(operacao: (tx: Transacao) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async (tx) => operacao(tx));
  }

  // mesma trava que o pagamento usa: quem chegar depois espera o primeiro
  // terminar e já lê o total/pagamentos atualizados
  async bloquearOs(
    tx: Transacao,
    numOs: number,
    cnpjEmpresa: string,
  ): Promise<void> {
    await tx.$queryRaw`
      SELECT num_os
      FROM ordem_servico
      WHERE num_os = ${numOs}
        AND cnpj_empresa = ${cnpjEmpresa}
      FOR UPDATE
    `;
  }

  buscarOsParaItem(tx: Transacao, numOs: number, cnpjEmpresa: string) {
    return tx.ordemServico.findFirst({
      where: { numOs, cnpjEmpresa },
      select: {
        numOs: true,
        status: true,
        vlTotal: true,
        pagamentos: { select: { valorPago: true } },
      },
    });
  }

  // só pra descobrir de qual O.S. é o item antes de travar
  buscarNumOsDoItem(idItemOs: number, cnpjEmpresa: string) {
    return this.prisma.itensOs.findFirst({
      where: { idItemOs, ordemServico: { cnpjEmpresa } },
      select: { numOs: true },
    });
  }

  buscarItem(tx: Transacao, idItemOs: number, numOs: number) {
    return tx.itensOs.findFirst({ where: { idItemOs, numOs } });
  }

  // cria o item e já atualiza o vl_total da OS na mesma transação,
  // senão o valor da OS fica diferente da soma dos itens
  async registrar(tx: Transacao, dto: ItemOsDto) {
    const item = await tx.itensOs.create({
      data: {
        numOs: dto.numOs,
        tipo: dto.tipo,
        descricao: dto.descricao.trim(),
        quantidade: dto.quantidade,
        valorUnitario: dto.valorUnitario,
      },
    });

    await this.recalcularTotal(tx, dto.numOs);
    return item;
  }

  async remover(tx: Transacao, idItemOs: number, numOs: number) {
    await tx.itensOs.delete({ where: { idItemOs } });
    await this.recalcularTotal(tx, numOs);
  }

  private async recalcularTotal(tx: Transacao, numOs: number) {
    const itens = await tx.itensOs.findMany({
      where: { numOs },
      select: { quantidade: true, valorUnitario: true },
    });

    const total = itens.reduce(
      (soma, item) => soma.plus(subtotal(item.quantidade, item.valorUnitario)),
      new Prisma.Decimal(0),
    );

    await tx.ordemServico.update({
      where: { numOs },
      data: { vlTotal: total },
    });
  }

  findByNumOs(numOs: number, cnpjEmpresa: string) {
    return this.prisma.itensOs.findMany({
      where: {
        numOs,
        ordemServico: { cnpjEmpresa },
      },
      orderBy: { idItemOs: 'asc' },
    });
  }
}
