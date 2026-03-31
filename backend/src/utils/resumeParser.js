const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const parseResumeFile = async (file) => {
  const { buffer, mimetype } = file;
  
  if (mimetype === 'application/pdf') {
    const data = await pdf(buffer);
    return data.text;
  } 
  
  if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const data = await mammoth.extractRawText({ buffer });
    return data.value;
  }

  throw new Error('Unsupported file format. Please upload PDF or DOCX.');
};

module.exports = { parseResumeFile };
