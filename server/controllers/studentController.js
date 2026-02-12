import Student from '../models/Student.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { logProvenance, logProvenanceBulk } from '../utils/provenance.js';
import { calculateCGPA } from '../utils/cgpa.js';
import Notification from '../models/Notification.js';

/**
 * GET /api/students - List students with optional pagination, search, department filter
 */
export const getStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  const search = (req.query.search || '').trim();
  const department = (req.query.department || '').trim();

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { rollNumber: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) {
    filter.department = { $regex: department, $options: 'i' };
  }

  const [students, total] = await Promise.all([
    Student.find(filter).populate('createdBy', 'name email').sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    Student.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: students,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * POST /api/students - Create student (Admin only)
 */
export const createStudent = asyncHandler(async (req, res) => {
  const { name, rollNumber, department, semester } = req.body;
  const exists = await Student.findOne({ rollNumber });
  if (exists) {
    throw new ApiError(400, 'Student with this roll number already exists.');
  }
  const student = await Student.create({
    name,
    rollNumber,
    department,
    semester,
    createdBy: req.user._id,
  });
  await Notification.create({
    message: `Student "${name}" (${rollNumber}) was added.`,
    type: 'success',
  });
  res.status(201).json({ success: true, data: student });
});

/**
 * GET /api/students/:id - Get single student
 */
export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate('createdBy', 'name email');
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }
  res.status(200).json({ success: true, data: student });
});

/**
 * PUT /api/students/:id - Update student (Admin: full; Staff: academic only)
 */
export const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const isAdmin = req.user.role === 'admin';
  const isStaff = req.user.role === 'staff';

  const changes = {};
  const allowedAcademic = ['attendance', 'internalMarks'];
  const allowedAdmin = ['name', 'rollNumber', 'department', 'semester', 'attendance', 'internalMarks'];

  for (const key of isAdmin ? allowedAdmin : allowedAcademic) {
    if (req.body[key] !== undefined) {
      const oldVal = student[key];
      let newVal = req.body[key];
      if (key === 'attendance' || key === 'internalMarks') {
        newVal = Math.max(0, Math.min(100, Number(newVal)));
      }
      if (String(oldVal) !== String(newVal)) {
        changes[key] = { oldVal, newVal };
        student[key] = newVal;
      }
    }
  }

  if (changes.internalMarks) {
    const newCGPA = calculateCGPA(student.internalMarks);
    const oldCGPA = student.cgpa;
    if (oldCGPA !== newCGPA) {
      changes.cgpa = { oldVal: oldCGPA, newVal: newCGPA };
    }
    student.cgpa = newCGPA;
  }

  student.updatedAt = new Date();
  await student.save();

  if (Object.keys(changes).length > 0) {
    await logProvenanceBulk(student._id, changes, req.user._id);
  }

  await Notification.create({
    message: `Academic data updated for student ${student.rollNumber}.`,
    type: 'info',
  });

  const updated = await Student.findById(student._id).populate('createdBy', 'name email');
  res.status(200).json({ success: true, data: updated });
});

/**
 * DELETE /api/students/:id - Delete student (Admin only)
 */
export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }
  await student.deleteOne();
  await Notification.create({
    message: `Student "${student.name}" (${student.rollNumber}) was removed.`,
    type: 'warning',
  });
  res.status(200).json({ success: true, message: 'Student deleted.' });
});
