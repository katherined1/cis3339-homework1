// Client-side validation rules. These mirror the backend schemas so users get
// instant feedback; the server still validates everything on its own.

export function validateStudent(form) {
  const errors = {};
  const name = form.name.trim();
  const studentId = form.studentId.trim();
  const phone = form.phone.trim();
  const zip = form.zip.trim();

  if (!name) errors.name = 'Name is required.';
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!studentId) errors.studentId = 'Student ID is required.';
  else if (!/^\d{1,10}$/.test(studentId)) errors.studentId = 'Student ID must be 1-10 digits.';

  if (!phone) errors.phone = 'Phone is required.';
  else if (!/^[0-9()+\-.\s]{7,20}$/.test(phone))
    errors.phone = 'Use 7-20 digits, spaces, dashes or parentheses (e.g. 555-1234).';

  if (!zip) errors.zip = 'ZIP code is required.';
  else if (!/^\d{5}(-\d{4})?$/.test(zip)) errors.zip = 'ZIP code must be 5 digits (e.g. 77004).';

  return errors;
}

export function validateCourse(form) {
  const errors = {};
  const courseId = form.courseId.trim();
  const name = form.name.trim();

  if (!courseId) errors.courseId = 'Course ID is required.';
  else if (courseId.length > 20) errors.courseId = 'Course ID must be 20 characters or fewer.';

  if (!name) errors.name = 'Course name is required.';
  else if (name.length > 150) errors.name = 'Course name must be 150 characters or fewer.';

  return errors;
}
