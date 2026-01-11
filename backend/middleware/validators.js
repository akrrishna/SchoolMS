const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

const badRequest = (res, message) => res.status(400).json({ message });

const validateNotice = (req, res, next) => {
  const { title, content, category, date } = req.body;
  const validCategories = ['exam', 'holiday', 'general', 'admission'];
  if (!isNonEmpty(title)) return badRequest(res, 'Title is required');
  if (!isNonEmpty(content)) return badRequest(res, 'Content is required');
  if (!validCategories.includes(category)) return badRequest(res, 'Invalid category');
  if (!isNonEmpty(date)) return badRequest(res, 'Date is required');
  return next();
};

const validateResult = (req, res, next) => {
  const { title, examType, year, program } = req.body;
  const validExam = ['SEE', '+2', 'Internal'];
  if (!isNonEmpty(title)) return badRequest(res, 'Title is required');
  if (!validExam.includes(examType)) return badRequest(res, 'Invalid exam type');
  if (!isNonEmpty(year)) return badRequest(res, 'Year is required');
  if (!isNonEmpty(program)) return badRequest(res, 'Program is required');
  return next();
};

const validateFaculty = (req, res, next) => {
  const { name, designation, department } = req.body;
  if (!isNonEmpty(name)) return badRequest(res, 'Name is required');
  if (!isNonEmpty(designation)) return badRequest(res, 'Designation is required');
  if (!isNonEmpty(department)) return badRequest(res, 'Department is required');
  return next();
};

const validateEvent = (req, res, next) => {
  const { title, eventDate, eventType } = req.body;
  const validTypes = ['sports', 'cultural', 'academic', 'other'];
  if (!isNonEmpty(title)) return badRequest(res, 'Title is required');
  if (!isNonEmpty(eventDate)) return badRequest(res, 'Event date is required');
  if (!validTypes.includes(eventType)) return badRequest(res, 'Invalid event type');
  return next();
};

const validateGallery = (req, res, next) => {
  const { title, category } = req.body;
  const validCats = ['events', 'infrastructure', 'sports', 'cultural'];
  if (!isNonEmpty(title)) return badRequest(res, 'Title is required');
  if (!validCats.includes(category)) return badRequest(res, 'Invalid category');
  return next();
};

module.exports = {
  validateNotice,
  validateResult,
  validateFaculty,
  validateEvent,
  validateGallery,
};

