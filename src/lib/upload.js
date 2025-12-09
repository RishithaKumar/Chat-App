const CLOUD_NAME = "dvhiw73uj"; // your Cloudinary cloud name
const UPLOAD_PRESET = "unsigned_upload"; // your unsigned upload preset

const upload = async (file) => {
  if (!file) return null;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Cloudinary upload failed");
    }

    const data = await res.json();
    return data.secure_url; // returns the uploaded image URL
  } catch (error) {
    console.error("Upload error:", error);
    return null;
  }
};

export default upload;
