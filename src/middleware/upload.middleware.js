const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Función genérica para crear una configuración de almacenamiento de Multer
const createStorage = (subfolder) => {
  return multer.diskStorage({
    destination: function (req, file, cb) {
      const dest = path.join(__dirname, `../../uploads/${subfolder}/`);
      // Aseguramos que el directorio de destino exista
      fs.mkdirSync(dest, { recursive: true });
      cb(null, dest);
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const fileExtension = path.extname(file.originalname);
      const enrollmentId = req.params.enrollmentId;
      cb(null, `enrollment-${enrollmentId}-${uniqueSuffix}${fileExtension}`);
    }
  });
};

// Creamos una configuración específica para certificados
const certificateStorage = createStorage('certificates');
const uploadCertificate = multer({ storage: certificateStorage });

// Creamos una configuración específica para facturas
const invoiceStorage = createStorage('invoices');
const uploadInvoice = multer({ storage: invoiceStorage });

module.exports = {
  uploadCertificate,
  uploadInvoice,
};