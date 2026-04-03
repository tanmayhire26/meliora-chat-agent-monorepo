import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PrAnalysis, PrAnalysisSchema } from './pr-analysis.schema';
import { PrAnalysisService } from './pr-analysis.service';
import { PrAnalysisController } from './pr-analysis.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PrAnalysis.name, schema: PrAnalysisSchema },
    ]),
  ],
  providers: [PrAnalysisService],
  controllers: [PrAnalysisController],
  exports: [PrAnalysisService],
})
export class PrAnalysisModule {}
