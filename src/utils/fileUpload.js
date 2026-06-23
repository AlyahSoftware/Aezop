/* eslint-disable no-unused-vars */
// src/utils/fileUpload.js
export const beforeUpload = (file) => {
  const isAllowedType = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'video/mp4',
  ].includes(file.type);
  
  if (!isAllowedType) {
    console.error('You can only upload JPG/PNG/WEBP/PDF/MP4 files!');
    return false;
  }

  const isLt10M = file.size / 1024 / 1024 < 10;
  if (!isLt10M) {
    console.error('Image must smaller than 10MB!');
    return false;
  }

  return isAllowedType && isLt10M;
};

export const dummyRequest = ({ file, onSuccess }) => {
  setTimeout(() => {
    onSuccess("ok");
  }, 0);
};

export const normFile = (e) => {
  if (Array.isArray(e)) {
    return e;
  }
  return e?.fileList;
};

export const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};