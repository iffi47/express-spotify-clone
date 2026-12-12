const cloudinary = require("../config/cloudinary");
const fs = require("fs");

const uploadLargeAudioToCloudinary = async (filePath, folder) => {
 try {
  return await new Promise((resolve, reject) => {
   cloudinary.uploader.upload_large(
    filePath,
    {
     folder,
     resource_type: "video",
     chunk_size: 5 * 1024 * 1024,
    },
    (error, result) => {
     if (error) {
      reject(error);
      return;
     }
     resolve(result);
    },
   );
  });
 } catch (error) {
  throw new Error(`Failed to upload to Cloudinary: ${error.message}`, {
   cause: error,
  });
 } finally {
  if (fs.existsSync(filePath)) {
   fs.unlinkSync(filePath);
  }
 }
};

const uploadToCloudinary = async (filePath, folder) =>{
  try {
    const result = await cloudinary.uploader.upload(filePath,{
      folder,
      resource_type:"auto"
    });
    //Delete the local file after successfull upload
    fs.unlinkSync(filePath);
    return result;
  } catch (error) {
    //Delete the localfile in case of error
    if(fs.existsSync(filePath)){
      fs.unlinkSync(filePath)
    }
    throw new Error(`Failed to upload to Cloudinary: ${error.message}`, {
     cause: error,
    });
  }
};

module.exports = { uploadToCloudinary, uploadLargeAudioToCloudinary };