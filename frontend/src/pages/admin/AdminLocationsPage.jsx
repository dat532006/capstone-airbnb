import { useState } from "react";
import { api } from "../../api/client.js";
import { ConfirmDialog } from "../../components/ConfirmDialog.jsx";
import { Field } from "../../components/Field.jsx";
import { FormDialog } from "../../components/FormDialog.jsx";
import { ImageUpload } from "../../components/ImageUpload.jsx";
import { ListPage } from "../../components/ListPage.jsx";
import { Photo } from "../../components/Photo.jsx";
import { usePagedList } from "../../hooks/usePagedList.js";
import { readForm } from "../../utils/forms.js";

const FIELDS = [
  { name: "tenViTri", label: "Tên vị trí" },
  { name: "tinhThanh", label: "Tỉnh thành" },
  { name: "quocGia", label: "Quốc gia" },
];

const formatLocation = ({ tenViTri, tinhThanh }) => `${tenViTri}, ${tinhThanh}`;

export function AdminLocationsPage() {
  const locations = usePagedList("/vi-tri");
  const [dialog, setDialog] = useState(null);
  const closeDialog = () => setDialog(null);
  const finish = () => {
    closeDialog();
    locations.reload();
  };

  const save = async (form) => {
    const data = readForm(form);
    if (dialog.location) await api.put(`/vi-tri/${dialog.location.id}`, data);
    else await api.post("/vi-tri", data);
    finish();
  };
  const remove = async () => {
    await api.delete(`/vi-tri/${dialog.location.id}`);
    finish();
  };

  const columns = [
    {
      label: "Vị trí",
      render: ({ tenViTri, hinhAnh }) => (
        <span className="with-photo">
          <Photo path={hinhAnh} alt="" />
          {tenViTri}
        </span>
      ),
    },
    { label: "Tỉnh thành", render: ({ tinhThanh }) => tinhThanh },
    { label: "Quốc gia", render: ({ quocGia }) => quocGia },
    {
      label: "Thao tác",
      render: (location) => (
        <div className="actions">
          <button
            type="button"
            className="link-button"
            onClick={() => setDialog({ type: "edit", location })}
          >
            Sửa
          </button>
          <button
            type="button"
            className="link-button"
            onClick={() => setDialog({ type: "remove", location })}
          >
            Xoá
          </button>
        </div>
      ),
    },
  ];
  return (
    <>
      <ListPage
        title="Quản lý vị trí"
        request={locations}
        columns={columns}
        searchLabel="Tìm theo tên, tỉnh thành, quốc gia"
        empty="Không có vị trí nào."
        action={
          <button
            type="button"
            className="button button--primary"
            onClick={() => setDialog({ type: "edit" })}
          >
            Thêm vị trí
          </button>
        }
      />
      {dialog?.type === "edit" && (
        <FormDialog
          title={dialog.location ? "Sửa vị trí" : "Thêm vị trí"}
          submitLabel="Lưu"
          onSubmit={save}
          onClose={closeDialog}
          extra={
            dialog.location ? (
              <ImageUpload
                path={`/vi-tri/upload-hinh-vitri?maViTri=${dialog.location.id}`}
                label="Đổi ảnh vị trí"
                onUploaded={finish}
              />
            ) : (
              <p className="hint">Lưu xong thì bấm Sửa để thêm ảnh.</p>
            )
          }
        >
          {(errors) =>
            FIELDS.map(({ name, label }) => (
              <Field
                key={name}
                label={label}
                name={name}
                defaultValue={dialog.location?.[name]}
                required
                maxLength={255}
                error={errors[name]}
              />
            ))
          }
        </FormDialog>
      )}
      {dialog?.type === "remove" && (
        <ConfirmDialog
          title="Xoá vị trí?"
          description={`${formatLocation(dialog.location)}. Không thể khôi phục vị trí sau khi xoá.`}
          confirmLabel="Xoá vị trí"
          onConfirm={remove}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
