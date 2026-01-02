import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { ConfigService } from '@nestjs/config';
import { Admin, UserRole } from '../../entities/admin.entity';
import { Teacher } from '../../entities/teacher.entity';
import { Student } from '../../entities/student.entity';
import {
  AdminLoginDto,
  TeacherLoginDto,
  TeacherRegisterDto,
  StudentLoginDto,
  StudentRegisterDto,
  GoogleAuthDto,
  ChangePasswordDto,
} from '../../dtos/auth.dto';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    const clientId = this.configService.get('GOOGLE_CLIENT_ID');
    if (clientId && clientId !== 'your-client-id') {
      this.googleClient = new OAuth2Client(clientId);
    }
  }


  async adminLogin(loginDto: AdminLoginDto) {
    const { username, password } = loginDto;

    const admin = await this.adminRepository.findOne({ where: { username } });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      throw new UnauthorizedException("Username yoki parol noto'g'ri");
    }

    const token = this.generateToken(admin.id, admin.username, UserRole.ADMIN);

    return {
      success: true,
      message: 'Admin muvaffaqiyatli login qilindi',
      data: {
        token,
        user: {
          id: admin.id,
          username: admin.username,
          role: UserRole.ADMIN,
        },
      },
    };
  }

  async teacherLogin(loginDto: TeacherLoginDto) {
    const { email, password } = loginDto;

    const teacher = await this.teacherRepository.findOne({
      where: { email, isDeleted: false },
    });

    if (!teacher) {
      throw new UnauthorizedException('Email topilmadi');
    }

    if (!teacher.password) {
      throw new UnauthorizedException(
        "Bu email Google orqali ro'yxatdan o'tgan. Google Login dan foydalaning",
      );
    }

    if (!(await bcrypt.compare(password, teacher.password))) {
      throw new UnauthorizedException("Parol noto'g'ri");
    }

    if (!teacher.isActive) {
      throw new UnauthorizedException(
        "Sizning hisobingiz faol emas. Admin bilan bog'laning",
      );
    }

    const token = this.generateToken(
      teacher.id,
      teacher.email,
      UserRole.TEACHER,
    );

    return {
      success: true,
      message: "O'qituvchi muvaffaqiyatli login qilindi",
      data: {
        token,
        user: {
          id: teacher.id,
          email: teacher.email,
          fullName: teacher.fullName,
          role: UserRole.TEACHER,
          imageUrl: teacher.imageUrl,
        },
      },
    };
  }

  async teacherRegister(registerDto: TeacherRegisterDto) {
    const { email, password, fullName, phoneNumber, specification, hourPrice } =
      registerDto;

    const existingTeacher = await this.teacherRepository.findOne({
      where: { email },
    });

    if (existingTeacher) {
      throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = this.teacherRepository.create({
      email,
      password: hashedPassword,
      fullName,
      phoneNumber,
      specification,
      hourPrice: hourPrice || 0,
      role: UserRole.TEACHER,
      isActive: true,
      isDeleted: false,
    });

    await this.teacherRepository.save(teacher);

    const token = this.generateToken(
      teacher.id,
      teacher.email,
      UserRole.TEACHER,
    );

    return {
      success: true,
      message: "Muvaffaqiyatli ro'yxatdan o'tdingiz",
      data: {
        token,
        user: {
          id: teacher.id,
          email: teacher.email,
          fullName: teacher.fullName,
          role: UserRole.TEACHER,
        },
      },
    };
  }

  async teacherGoogleLogin(googleAuthDto: GoogleAuthDto) {
    if (!this.googleClient) {
      throw new UnauthorizedException('Google OAuth sozlanmagan');
    }

    try {
      const { idToken } = googleAuthDto;

      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.configService.get('GOOGLE_CLIENT_ID'),
      });

      const payload = ticket.getPayload();
      const { sub: googleId, email, name, picture } = payload;

      let teacher = await this.teacherRepository.findOne({
        where: [{ email }, { googleId }],
      });

      if (!teacher) {
        teacher = this.teacherRepository.create({
          email,
          fullName: name,
          googleId,
          imageUrl: picture,
          role: UserRole.TEACHER,
          isActive: true,
        });
      } else {
        teacher.googleId = googleId;
        teacher.imageUrl = picture;
      }

      await this.teacherRepository.save(teacher);

      const token = this.generateToken(
        teacher.id,
        teacher.email,
        UserRole.TEACHER,
      );

      return {
        success: true,
        message: 'Google orqali muvaffaqiyatli login qilindi',
        data: {
          token,
          user: {
            id: teacher.id,
            email: teacher.email,
            fullName: teacher.fullName,
            role: UserRole.TEACHER,
            imageUrl: teacher.imageUrl,
          },
        },
      };
    } catch (error) {
      throw new UnauthorizedException(
        'Google authentication xato: ' + error.message,
      );
    }
  }

  async studentLogin(loginDto: StudentLoginDto) {
    const { phoneNumber, password } = loginDto;

    const student = await this.studentRepository.findOne({
      where: { phoneNumber },
    });

    if (!student) {
      throw new UnauthorizedException('Telefon raqam topilmadi');
    }

    if (student.isBlocked) {
      throw new UnauthorizedException(
        `Sizning hisobingiz bloklangan. Sabab: ${student.blockedReason || "Ma'lum emas"}`,
      );
    }

    if (password) {
      throw new BadRequestException(
        "Student password autentifikatsiyasi hali qo'shilmagan",
      );
    }

    const token = this.generateToken(
      student.id,
      student.phoneNumber,
      UserRole.STUDENT,
    );

    return {
      success: true,
      message: "O'quvchi muvaffaqiyatli login qilindi",
      data: {
        token,
        user: {
          id: student.id,
          phoneNumber: student.phoneNumber,
          firstName: student.firstName,
          lastName: student.lastName,
          role: UserRole.STUDENT,
        },
      },
    };
  }

  async studentRegister(registerDto: StudentRegisterDto) {
    const { phoneNumber, firstName, lastName, tgUsername } = registerDto;

    const existingStudent = await this.studentRepository.findOne({
      where: { phoneNumber },
    });

    if (existingStudent) {
      throw new ConflictException(
        "Bu telefon raqam allaqachon ro'yxatdan o'tgan",
      );
    }

    const student = this.studentRepository.create({
      phoneNumber,
      firstName,
      lastName,
      tgUsername,
      role: UserRole.STUDENT,
      isBlocked: false,
    });

    await this.studentRepository.save(student);

    const token = this.generateToken(
      student.id,
      student.phoneNumber,
      UserRole.STUDENT,
    );

    return {
      success: true,
      message: "Muvaffaqiyatli ro'yxatdan o'tdingiz",
      data: {
        token,
        user: {
          id: student.id,
          phoneNumber: student.phoneNumber,
          firstName: student.firstName,
          lastName: student.lastName,
          role: UserRole.STUDENT,
        },
      },
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto, role: UserRole) {
    if (role === UserRole.TEACHER) {
      const teacher = await this.teacherRepository.findOne({
        where: { id: userId },
      });

      if (!teacher || !teacher.password) {
        throw new BadRequestException("Parol o'zgartirish mumkin emas");
      }

      if (!(await bcrypt.compare(dto.oldPassword, teacher.password))) {
        throw new UnauthorizedException("Eski parol noto'g'ri");
      }

      teacher.password = await bcrypt.hash(dto.newPassword, 10);
      await this.teacherRepository.save(teacher);

      return {
        success: true,
        message: "Parol muvaffaqiyatli o'zgartirildi",
      };
    }

    throw new BadRequestException("Bu funksiya hali qo'shilmagan");
  }

  async getProfile(userId: string, role: UserRole) {
    if (role === UserRole.ADMIN) {
      const admin = await this.adminRepository.findOne({
        where: { id: userId },
      });
      return { success: true, data: { ...admin, password: undefined } };
    }

    if (role === UserRole.TEACHER) {
      const teacher = await this.teacherRepository.findOne({
        where: { id: userId },
      });
      return { success: true, data: { ...teacher, password: undefined } };
    }

    if (role === UserRole.STUDENT) {
      const student = await this.studentRepository.findOne({
        where: { id: userId },
      });
      return { success: true, data: student };
    }

    throw new UnauthorizedException('User topilmadi');
  }

  private generateToken(
    userId: string,
    identifier: string,
    role: UserRole,
  ): string {
    const payload = { sub: userId, identifier, role };
    return this.jwtService.sign(payload);
  }

  async validateUser(userId: string): Promise<any> {
    const admin = await this.adminRepository.findOne({ where: { id: userId } });
    if (admin) return { ...admin, password: undefined };

    const teacher = await this.teacherRepository.findOne({
      where: { id: userId },
    });
    if (teacher) return { ...teacher, password: undefined };

    const student = await this.studentRepository.findOne({
      where: { id: userId },
    });
    if (student) return student;

    return null;
  }
}
