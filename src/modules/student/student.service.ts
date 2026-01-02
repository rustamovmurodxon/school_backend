import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../../entities/student.entity';
import { CreateStudentDto, UpdateStudentDto } from '../../dtos/student.dto';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async create(createStudentDto: CreateStudentDto) {
    const exists = await this.studentRepository.findOne({
      where: { phoneNumber: createStudentDto.phoneNumber },
    });

    if (exists) {
      throw new ConflictException('Bu telefon raqam allaqachon ro\'yxatdan o\'tgan');
    }

    const student = this.studentRepository.create(createStudentDto);
    await this.studentRepository.save(student);

    return {
      success: true,
      message: 'O\'quvchi muvaffaqiyatli yaratildi',
      data: student,
    };
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [items, totalCount] = await this.studentRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      success: true,
      data: {
        items,
        totalCount,
        pageNumber: page,
        pageSize: limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findOne(id: string) {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('O\'quvchi topilmadi');
    }

    return {
      success: true,
      data: student,
    };
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('O\'quvchi topilmadi');
    }

    Object.assign(student, updateStudentDto);
    await this.studentRepository.save(student);

    return {
      success: true,
      message: 'O\'quvchi ma\'lumotlari yangilandi',
      data: student,
    };
  }

  async block(id: string, reason: string) {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('O\'quvchi topilmadi');
    }

    student.isBlocked = true;
    student.blockedAt = new Date();
    student.blockedReason = reason;
    await this.studentRepository.save(student);

    return {
      success: true,
      message: 'O\'quvchi bloklandi',
      data: true,
    };
  }

  async unblock(id: string) {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('O\'quvchi topilmadi');
    }

    student.isBlocked = false;
    student.blockedAt = null;
    student.blockedReason = null;
    await this.studentRepository.save(student);

    return {
      success: true,
      message: 'O\'quvchi blokdan chiqarildi',
      data: true,
    };
  }
}
