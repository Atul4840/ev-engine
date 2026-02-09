import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getVehiclePerformance(vehicleId: string) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [vehicleAgg, meterAgg] = await Promise.all([
      // Vehicle (DC + temp)
      this.prisma.vehicleTelemetryHistory.aggregate({
        where: {
          vehicleId,
          timestamp: { gte: since },
        },
        _sum: {
          kwhDeliveredDc: true,
        },
        _avg: {
          batteryTemp: true,
        },
      }),

      // Meter (AC)
      this.prisma.meterTelemetryHistory.aggregate({
        where: {
          meterId: vehicleId, // 1:1 assumption
          timestamp: { gte: since },
        },
        _sum: {
          kwhConsumedAc: true,
        },
      }),
    ]);

    const totalDc =
      vehicleAgg._sum.kwhDeliveredDc ?? new Prisma.Decimal(0);

    const totalAc =
      meterAgg._sum.kwhConsumedAc ?? new Prisma.Decimal(0);

    const efficiency =  (totalAc).gt(0) ? totalDc.div(totalAc) : new Prisma.Decimal(0);
    return {
      vehicleId,
      last24Hours: {
        totalAcKwh: totalAc.toNumber(),
        totalDcKwh: totalDc.toNumber(),
        efficiency: efficiency.toNumber() > 0  ? Math.round(efficiency.toNumber() * 100 * 100) / 100 : 0, // in percentage
        avgBatteryTemp: vehicleAgg._avg.batteryTemp?.toNumber() ?? null,
      },
    };
  }
}
