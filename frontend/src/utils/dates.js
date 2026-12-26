// Hôm nay theo giờ Việt Nam dạng YYYY-MM-DD, giống cách server tính.
export const getToday = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
