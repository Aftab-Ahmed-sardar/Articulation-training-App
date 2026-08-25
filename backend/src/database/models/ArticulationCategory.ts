import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export type ArticulationCategoryType = 'phoneme' | 'technical_word';

export interface ArticulationCategoryAttributes {
  id: number;
  slug: string;
  title: string;
  type: ArticulationCategoryType;
  description: string | null;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

type Creation = Optional<
  ArticulationCategoryAttributes,
  'id' | 'description' | 'sortOrder' | 'createdAt' | 'updatedAt'
>;

/**
 * Practice category — phoneme group (TH, R, …) or technical vocabulary set.
 */
export class ArticulationCategory
  extends Model<ArticulationCategoryAttributes, Creation>
  implements ArticulationCategoryAttributes
{
  declare id: number;
  declare slug: string;
  declare title: string;
  declare type: ArticulationCategoryType;
  declare description: string | null;
  declare sortOrder: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ArticulationCategory.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('phoneme', 'technical_word'),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(512),
      allowNull: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  },
  {
    sequelize,
    tableName: 'articulation_categories',
    modelName: 'ArticulationCategory',
  },
);
