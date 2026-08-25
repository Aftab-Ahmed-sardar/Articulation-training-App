import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export type ArticulationSessionStatus = 'active' | 'completed' | 'aborted';

export interface ArticulationSessionAttributes {
  id: number;
  userId: number;
  categoryId: number;
  status: ArticulationSessionStatus;
  currentItemIndex: number;
  startedAt: Date;
  endedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type Creation = Optional<
  ArticulationSessionAttributes,
  'id' | 'status' | 'currentItemIndex' | 'endedAt' | 'startedAt' | 'createdAt' | 'updatedAt'
>;

export class ArticulationSession
  extends Model<ArticulationSessionAttributes, Creation>
  implements ArticulationSessionAttributes
{
  declare id: number;
  declare userId: number;
  declare categoryId: number;
  declare status: ArticulationSessionStatus;
  declare currentItemIndex: number;
  declare startedAt: Date;
  declare endedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ArticulationSession.init(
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
    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'category_id',
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'aborted'),
      allowNull: false,
      defaultValue: 'active',
    },
    currentItemIndex: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      field: 'current_item_index',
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
    tableName: 'articulation_sessions',
    modelName: 'ArticulationSession',
  },
);
