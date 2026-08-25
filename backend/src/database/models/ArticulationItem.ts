import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/database';

export interface ArticulationItemAttributes {
  id: number;
  categoryId: number;
  text: string;
  ipa: string | null;
  tipMouthPosition: string;
  tipNotes: string | null;
  exampleSentence: string | null;
  difficulty: number;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

type Creation = Optional<
  ArticulationItemAttributes,
  | 'id'
  | 'ipa'
  | 'tipNotes'
  | 'exampleSentence'
  | 'difficulty'
  | 'sortOrder'
  | 'createdAt'
  | 'updatedAt'
>;

/**
 * Single pronounceable target (phoneme word or technical term).
 */
export class ArticulationItem
  extends Model<ArticulationItemAttributes, Creation>
  implements ArticulationItemAttributes
{
  declare id: number;
  declare categoryId: number;
  declare text: string;
  declare ipa: string | null;
  declare tipMouthPosition: string;
  declare tipNotes: string | null;
  declare exampleSentence: string | null;
  declare difficulty: number;
  declare sortOrder: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ArticulationItem.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'category_id',
    },
    text: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    ipa: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
    tipMouthPosition: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'tip_mouth_position',
    },
    tipNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'tip_notes',
    },
    exampleSentence: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'example_sentence',
    },
    difficulty: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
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
    tableName: 'articulation_items',
    modelName: 'ArticulationItem',
  },
);
