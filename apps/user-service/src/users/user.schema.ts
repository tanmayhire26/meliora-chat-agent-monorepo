import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  DEVELOPER = 'developer',
  ENGINEERING_MANAGER = 'engineering_manager',
  CTO = 'cto',
}

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ unique: true, sparse: true, index: true })
  github_username?: string;

  @Prop()
  github_id?: string;

  @Prop()
  avatar_url?: string;

  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.DEVELOPER,
    index: true,
  })
  role!: UserRole;

  @Prop({ type: [String], default: [] })
  skills!: string[];

  @Prop({ type: [String], default: [] })
  teams!: string[];

  @Prop()
  title?: string;

  @Prop()
  department?: string;

  @Prop({ default: true })
  is_active!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
