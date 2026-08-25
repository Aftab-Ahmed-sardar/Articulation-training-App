/**
 * Central model registry — import all models so sync/associations see them.
 */
import { User } from './User';
import { InterviewSession } from './InterviewSession';
import { InterviewTurn } from './InterviewTurn';
import { InterviewReport } from './InterviewReport';
import { ArticulationCategory } from './ArticulationCategory';
import { ArticulationItem } from './ArticulationItem';
import { ArticulationSession } from './ArticulationSession';
import { ArticulationAttempt } from './ArticulationAttempt';

export const models = {
  User,
  InterviewSession,
  InterviewTurn,
  InterviewReport,
  ArticulationCategory,
  ArticulationItem,
  ArticulationSession,
  ArticulationAttempt,
};

export function registerAssociations(): void {
  User.hasMany(InterviewSession, {
    foreignKey: 'userId',
    as: 'interviewSessions',
  });
  InterviewSession.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
  });

  InterviewSession.hasMany(InterviewTurn, {
    foreignKey: 'sessionId',
    as: 'turns',
  });
  InterviewTurn.belongsTo(InterviewSession, {
    foreignKey: 'sessionId',
    as: 'session',
  });

  InterviewSession.hasOne(InterviewReport, {
    foreignKey: 'sessionId',
    as: 'report',
  });
  InterviewReport.belongsTo(InterviewSession, {
    foreignKey: 'sessionId',
    as: 'session',
  });
  InterviewReport.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
  });

  ArticulationCategory.hasMany(ArticulationItem, {
    foreignKey: 'categoryId',
    as: 'items',
  });
  ArticulationItem.belongsTo(ArticulationCategory, {
    foreignKey: 'categoryId',
    as: 'category',
  });

  User.hasMany(ArticulationSession, {
    foreignKey: 'userId',
    as: 'articulationSessions',
  });
  ArticulationSession.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
  });
  ArticulationSession.belongsTo(ArticulationCategory, {
    foreignKey: 'categoryId',
    as: 'category',
  });

  ArticulationSession.hasMany(ArticulationAttempt, {
    foreignKey: 'sessionId',
    as: 'attempts',
  });
  ArticulationAttempt.belongsTo(ArticulationSession, {
    foreignKey: 'sessionId',
    as: 'session',
  });
  ArticulationAttempt.belongsTo(ArticulationItem, {
    foreignKey: 'itemId',
    as: 'item',
  });
}

export {
  User,
  InterviewSession,
  InterviewTurn,
  InterviewReport,
  ArticulationCategory,
  ArticulationItem,
  ArticulationSession,
  ArticulationAttempt,
};
