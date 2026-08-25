import { User } from '../../database/models/User';

/**
 * Data-access layer for users.
 * No business rules — only Sequelize queries.
 */
export class AuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email: email.toLowerCase() } });
  }

  async findById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  async create(data: { email: string; passwordHash: string; name: string }): Promise<User> {
    return User.create({
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      name: data.name,
    });
  }
}

export const authRepository = new AuthRepository();
