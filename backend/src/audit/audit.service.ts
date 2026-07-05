import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(
    adminId: string,
    action: string,
    entity: string,
    entityId?: string,
    metadata?: Record<string, string>,
  ) {
    return this.prisma.auditLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId,
        metadata: metadata || {},
      },
    });
  }
}
