import { refTo } from "./schemas.js";

const ERROR_DESCRIPTIONS = {
  400: "Dữ liệu không hợp lệ",
  401: "Thiếu token, token sai hoặc hết hạn",
  403: "Không đủ quyền",
  404: "Không tìm thấy dữ liệu",
  409: "Xung đột với dữ liệu đang có",
  413: "Ảnh quá 5MB",
};

const jsonContent = (schema) => ({ "application/json": { schema } });

const successResponse = (content) => ({
  description: "Thành công",
  content: jsonContent({
    type: "object",
    properties: {
      statusCode: { type: "integer" },
      message: { type: "string" },
      content,
      dateTime: { type: "string", format: "date-time" },
    },
  }),
});

const errorResponse = (status, description = ERROR_DESCRIPTIONS[status]) => ({
  description,
  content: jsonContent(refTo("Loi")),
});

const parameter = (place, name, { description, required = place === "path", ...schema }) => ({
  name,
  in: place,
  required,
  description,
  schema: { type: "integer", minimum: 1, ...schema },
});

export const pathParam = (name, options = {}) => parameter("path", name, options);
export const queryParam = (name, options = {}) => parameter("query", name, options);

const buildRequestBody = (name) => ({
  required: true,
  content: {
    [name === "FileAnh" ? "multipart/form-data" : "application/json"]: { schema: refTo(name) },
  },
});

// Không ghi access nghĩa là API công khai.
// errors là { mã: mô tả }, mô tả undefined thì dùng câu mặc định.
export const operation = (tag, summary, options) => {
  const { access, note, parameters = [], body, status = 200, returns, errors = {} } = options;
  const allErrors = {
    ...((body || parameters.length > 0) && { 400: undefined }),
    ...(access && { 401: undefined }),
    ...(body === "FileAnh" && { 413: undefined }),
    ...errors,
  };
  return {
    tags: [tag],
    summary,
    description: [`**Quyền:** ${access ?? "Công khai"}`, note].filter(Boolean).join("\n\n"),
    ...(access && { security: [{ token: [] }] }),
    parameters,
    ...(body && { requestBody: buildRequestBody(body) }),
    responses: {
      [status]: successResponse(returns),
      ...Object.fromEntries(
        Object.entries(allErrors).map(([code, text]) => [code, errorResponse(code, text)]),
      ),
    },
  };
};
