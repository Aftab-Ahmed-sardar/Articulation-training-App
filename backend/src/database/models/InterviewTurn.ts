import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export type InterviewTurnRole = 'ai' | 'user';

export interface CorrectionPayload {
  needed: boolean;
  original?: string;
  natural?: string;
  explanation?: string;
}

export interface InterviewTurnAttributes {
  id: number;
  sessionId: number;
  turnIndex: number;
  role: InterviewTurnRole;
  text: string;
  audioUrl: string | null;
  correctionJson: CorrectionPayload | null;
  metaJson: Record<string, unknown> | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type InterviewTurnCreation = Optional<
  InterviewTurnAttributes,
  'id' | 'audioUrl' | 'correctionJson' | 'metaJson' | 'createdAt' | 'updatedAt'
>;

/**
 * Single conversational turn (AI question/feedback or user answer).
 */
export class InterviewTurn
  extends Model<InterviewTurnAttributes, InterviewTurnCreation>
  implements InterviewTurnAttributes
{
  declare id: number;
  declare sessionId: number;
  declare turnIndex: number;
  declare role: InterviewTurnRole;
  declare text: string;
  declare audioUrl: string | null;
  declare correctionJson: CorrectionPayload | null;
  declare metaJson: Record<string, unknown> | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

InterviewTurn.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'session_id',
    },
    turnIndex: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'turn_index',
    },
    role: {
      type: DataTypes.ENUM('ai', 'user'),
      allowNull: false,
    },
    text: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    audioUrl: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'audio_url',
    },
    correctionJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'correction_json',
    },
    metaJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'meta_json',
    },
  },
  {
    sequelize,
    tableName: 'interview_turns',
    modelName: 'InterviewTurn',
    indexes: [{ fields: ['session_id', 'turn_index'], unique: true }],
  },
);
