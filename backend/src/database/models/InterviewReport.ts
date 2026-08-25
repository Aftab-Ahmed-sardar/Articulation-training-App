import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export interface InterviewReportAttributes {
  id: number;
  sessionId: number;
  userId: number;
  overallScore: number;
  communication: number;
  grammar: number;
  pronunciation: number;
  articulation: number;
  confidence: number;
  fluency: number;
  technicalKnowledge: number;
  strengthsJson: string[];
  weaknessesJson: string[];
  suggestedPracticeJson: string[];
  rawAnalysisJson: Record<string, unknown> | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type InterviewReportCreation = Optional<
  InterviewReportAttributes,
  'id' | 'rawAnalysisJson' | 'createdAt' | 'updatedAt'
>;

/**
 * Post-interview scorecard generated from the full transcript.
 */
export class InterviewReport
  extends Model<InterviewReportAttributes, InterviewReportCreation>
  implements InterviewReportAttributes
{
  declare id: number;
  declare sessionId: number;
  declare userId: number;
  declare overallScore: number;
  declare communication: number;
  declare grammar: number;
  declare pronunciation: number;
  declare articulation: number;
  declare confidence: number;
  declare fluency: number;
  declare technicalKnowledge: number;
  declare strengthsJson: string[];
  declare weaknessesJson: string[];
  declare suggestedPracticeJson: string[];
  declare rawAnalysisJson: Record<string, unknown> | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

InterviewReport.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
      field: 'session_id',
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'user_id',
    },
    overallScore: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      field: 'overall_score',
    },
    communication: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    grammar: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    pronunciation: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    articulation: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    confidence: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    fluency: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    technicalKnowledge: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      field: 'technical_knowledge',
    },
    strengthsJson: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'strengths_json',
    },
    weaknessesJson: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'weaknesses_json',
    },
    suggestedPracticeJson: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'suggested_practice_json',
    },
    rawAnalysisJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'raw_analysis_json',
    },
  },
  {
    sequelize,
    tableName: 'interview_reports',
    modelName: 'InterviewReport',
  },
);
