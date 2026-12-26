import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../api/client.js";
import { Field } from "../components/Field.jsx";
import { RoomForm } from "../components/RoomForm.jsx";
import { ACCEPTED_TYPES, checkImage, toImageForm } from "../utils/image-file.js";

export function CreateRoomPage() {
  const navigate = useNavigate();
  const [image, setImage] = useState({});

  const chooseImage = ({ target }) => {
    const [file] = target.files;
    setImage(file ? { file, error: checkImage(file) } : {});
  };

  const create = async (data) => {
    if (image.error) return;
    const { id, tenPhong } = await api.post("/phong-thue", data);
    try {
      if (image.file) {
        await api.post(`/phong-thue/upload-hinh-phong?maPhong=${id}`, toImageForm(image.file));
      }
    } catch (err) {
      // Phòng đã được tạo. Ở lại trang này rồi gửi lại sẽ tạo thêm phòng thứ hai.
      const notice = `Đã tạo phòng, nhưng chưa tải được ảnh: ${err.fields.formFile ?? err.message}`;
      navigate(`/cho-thue/${id}`, { replace: true, state: { notice } });
      return;
    }
    navigate("/cho-thue", { state: { notice: `Đã đăng phòng ${tenPhong}.` } });
  };

  return (
    <section className="card-form card-form--wide">
      <title>Đăng phòng mới | Capstone Airbnb</title>
      <h1>Đăng phòng mới</h1>
      <RoomForm submitLabel="Đăng phòng" onSubmit={create}>
        <Field
          label="Ảnh phòng (JPG, PNG hoặc WEBP, tối đa 5MB)"
          type="file"
          accept={ACCEPTED_TYPES}
          onChange={chooseImage}
          error={image.error}
        />
      </RoomForm>
    </section>
  );
}
