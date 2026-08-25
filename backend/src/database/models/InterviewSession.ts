import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export type InterviewSessionStatus = 'active' | 'completed' | 'aborted';

export interface InterviewSessionAttributes {
  id: number;
  userId: number;
  jobTitle: string;
  experienceLevel: string;
  language: string;
  status: InterviewSessionStatus;
  modelName: string | null;
  startedAt: Date;
  endedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type InterviewSessionCreation = Optional<
  InterviewSessionAttributes,
  'id' | 'status' | 'modelName' | 'endedAt' | 'startedAt' | 'createdAt' | 'updatedAt'
>;

/**
 * One live job-interview practice session for a user.
 */
export class InterviewSession
  extends Model<InterviewSessionAttributes, InterviewSessionCreation>
  implements InterviewSessionAttributes
{
  declare id: number;
  declare userId: number;
  declare jobTitle: string;
  declare experienceLevel: string;
  declare language: string;
  declare status: InterviewSessionStatus;
  declare modelName: string | null;
  declare startedAt: Date;
  declare endedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

InterviewSession.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'user_id',
    },
    jobTitle: {
      type: DataTypes.STRING(160),
      allowNull: false,
      field: 'job_title',
    },
    experienceLevel: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'experience_level',
    },
    language: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'English',
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'aborted'),
      allowNull: false,
      defaultValue: 'active',
    },
    modelName: {
      type: DataTypes.STRING(120),
      allowNull: true,
      field: 'model_name',
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'started_at',
      defaultValue: DataTypes.NOW,
    },
    endedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'ended_at',
    },
  },
  {
    sequelize,
    tableName: 'interview_sessions',
    modelName: 'InterviewSession',
  },
);
