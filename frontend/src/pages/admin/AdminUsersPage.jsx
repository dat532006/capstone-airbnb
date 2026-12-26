import { useState } from "react";
import { api } from "../../api/client.js";
import { useAuth } from "../../auth/auth-context.js";
import { ConfirmDialog } from "../../components/ConfirmDialog.jsx";
import { Field } from "../../components/Field.jsx";
import { FormDialog } from "../../components/FormDialog.jsx";
import { ListPage } from "../../components/ListPage.jsx";
import { ProfileFields } from "../../components/ProfileFields.jsx";
import { usePagedList } from "../../hooks/usePagedList.js";
import { readProfileForm } from "../../utils/forms.js";

const ROLES = [
  { value: "USER", label: "Người dùng" },
  { value: "ADMIN", label: "Admin" },
];

const formatRole = ({ role }) => ROLES.find(({ value }) => value === role).label;

export function AdminUsersPage() {
  const { user: me, setUser } = useAuth();
  const users = usePagedList("/users");
  const [dialog, setDialog] = useState(null);
  const closeDialog = () => setDialog(null);
  const finish = () => {
    closeDialog();
    users.reload();
  };

  const isMe = ({ id }) => id === me.id;

  const save = async (form) => {
    const data = readProfileForm(form);
    if (dialog.user) {
      const saved = await api.put(`/users/${dialog.user.id}`, data);
      // Header đang hiện tên của chính admin.
      if (isMe(saved)) setUser(saved);
    } else {
      await api.post("/users", data);
    }
    finish();
  };
  const remove = async () => {
    await api.delete(`/users?id=${dialog.user.id}`);
    finish();
  };

  const columns = [
    { label: "Họ tên", render: ({ name }) => name },
    { label: "Email", render: ({ email }) => email },
    { label: "Số điện thoại", render: ({ phone }) => phone ?? "Chưa có" },
    { label: "Vai trò", render: formatRole },
    {
      label: "Thao tác",
      render: (user) => (
        <div className="actions">
          <button
            type="button"
            className="link-button"
            onClick={() => setDialog({ type: "edit", user })}
          >
            Sửa
          </button>
          {/* Server cũng chặn admin tự xoá và tự hạ quyền mình (BR06). */}
          {!isMe(user) && (
            <button
              type="button"
              className="link-button"
              onClick={() => setDialog({ type: "remove", user })}
            >
              Xoá
            </button>
          )}
        </div>
      ),
    },
  ];
  return (
    <>
      <ListPage
        title="Quản lý người dùng"
        request={users}
        columns={columns}
        searchLabel="Tìm theo họ tên, email"
        empty="Không có người dùng nào."
        action={
          <button
            type="button"
            className="button button--primary"
            onClick={() => setDialog({ type: "edit" })}
          >
            Thêm người dùng
          </button>
        }
      />
      {dialog?.type === "edit" && (
        <FormDialog
          title={dialog.user ? "Sửa người dùng" : "Thêm người dùng"}
          submitLabel="Lưu"
          onSubmit={save}
          onClose={closeDialog}
        >
          {(errors) => (
            <>
              <ProfileFields user={dialog.user} errors={errors} />
              {!dialog.user && (
                <Field
                  label="Mật khẩu (ít nhất 6 ký tự)"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  error={errors.password}
                />
              )}
              {!(dialog.user && isMe(dialog.user)) && (
                <Field
                  label="Vai trò"
                  name="role"
                  defaultValue={dialog.user?.role ?? "USER"}
                  options={ROLES}
                  error={errors.role}
                />
              )}
            </>
          )}
        </FormDialog>
      )}
      {dialog?.type === "remove" && (
        <ConfirmDialog
          title="Xoá người dùng?"
          description={`${dialog.user.name} (${dialog.user.email}). Không thể khôi phục tài khoản sau khi xoá.`}
          confirmLabel="Xoá người dùng"
          onConfirm={remove}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
