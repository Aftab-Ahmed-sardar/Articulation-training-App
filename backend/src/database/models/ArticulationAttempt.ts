import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export interface ArticulationFeedbackPayload {
  score: number;
  passed: boolean;
  transcript: string;
  mouthPositionTip: string;
  coachingNotes: string;
  spokenReply: string;
  issues: string[];
}

export interface ArticulationAttemptAttributes {
  id: number;
  sessionId: number;
  itemId: number;
  userTranscript: string;
  score: number;
  passed: boolean;
  feedbackJson: ArticulationFeedbackPayload;
  audioUrl: string | null;
  modelAudioUrl: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type Creation = Optional<
  ArticulationAttemptAttributes,
  'id' | 'audioUrl' | 'modelAudioUrl' | 'createdAt' | 'updatedAt'
>;

export class ArticulationAttempt
  extends Model<ArticulationAttemptAttributes, Creation>
  implements ArticulationAttemptAttributes
{
  declare id: number;
  declare sessionId: number;
  declare itemId: number;
  declare userTranscript: string;
  declare score: number;
  declare passed: boolean;
  declare feedbackJson: ArticulationFeedbackPayload;
  declare audioUrl: string | null;
  declare modelAudioUrl: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ArticulationAttempt.init(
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
    itemId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'item_id',
    },
    userTranscript: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'user_transcript',
    },
    score: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
    },
    passed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    feedbackJson: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'feedback_json',
    },
    audioUrl: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'audio_url',
    },
    modelAudioUrl: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'model_audio_url',
    },
  },
  {
    sequelize,
    tableName: 'articulation_attempts',
    modelName: 'ArticulationAttempt',
  },
);
