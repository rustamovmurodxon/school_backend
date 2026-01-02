// src/entities/admin.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.ADMIN })
  role: UserRole;

  @Column({ nullable: true })
  phoneNumber: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

// src/entities/teacher.entity.ts


// src/entities/student.entity.ts


// src/entities/lesson.entity.ts


// src/entities/lesson-template.entity.ts


// src/entities/transaction.entity.ts


// src/entities/teacher-payment.entity.ts


// src/entities/deleted-teacher.entity.ts


// src/entities/notification.entity.ts


// src/entities/lesson-history.entity.ts
