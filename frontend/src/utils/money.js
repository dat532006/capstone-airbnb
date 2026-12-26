const formatter = new Intl.NumberFormat("vi-VN");

export const formatMoney = (amount) => `${formatter.format(amount)} đ`;
