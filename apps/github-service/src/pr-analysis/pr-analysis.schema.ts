import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PrAnalysisDocument = PrAnalysis & Document;

@Schema()
export class PrScores {
  @Prop({ required: true, min: 0, max: 100 })
  code_quality!: number;

  @Prop({ required: true, min: 0, max: 100 })
  readability!: number;

  @Prop({ required: true, min: 0, max: 100 })
  maintainability!: number;

  @Prop({ required: true, min: 0, max: 100 })
  test_coverage_indication!: number;

  @Prop({ required: true, min: 0, max: 100 })
  security!: number;

  @Prop({ required: true, min: 0, max: 100 })
  performance!: number;

  @Prop({ required: true, min: 0, max: 100 })
  documentation!: number;

  @Prop({ required: true, min: 0, max: 100 })
  overall!: number;
}

export const PrScoresSchema = SchemaFactory.createForClass(PrScores);

@Schema({ timestamps: true, collection: 'pr_analyses' })
export class PrAnalysis {
  @Prop({ required: true, index: true })
  developer_github_username!: string;

  @Prop({ required: true })
  pr_number!: number;

  @Prop({ required: true, index: true })
  repo!: string;

  @Prop({ required: true })
  pr_title!: string;

  @Prop()
  pr_url?: string;

  @Prop({ type: PrScoresSchema, required: true })
  scores!: PrScores;

  @Prop({ required: true })
  summary!: string;

  @Prop({ type: [String], default: [] })
  strengths!: string[];

  @Prop({ type: [String], default: [] })
  improvements!: string[];

  @Prop({ default: Date.now })
  analyzed_at!: Date;
}

export const PrAnalysisSchema = SchemaFactory.createForClass(PrAnalysis);
