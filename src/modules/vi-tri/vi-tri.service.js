import { Prisma } from "@prisma/client";
import { AppError } from "../../common/app-error.js";
import { mapDatabaseErrors } from "../../common/database-errors.js";
import { discardImage, replaceImage } from "../../common/image-storage/index.js";
import { prisma } from "../../common/prisma.js";
import { searchPage } from "../../common/search.js";

const SEARCH_SOURCE = {
  table: Prisma.sql`vi_tri`,
  text: Prisma.sql`concat_ws(chr(10), ten_vi_tri, tinh_thanh, quoc_gia)`,
};

export const locationNotFound = () => new AppError(404, "Không tìm thấy vị trí");

const findLocations = (where) => prisma.viTri.findMany({ where, orderBy: { id: "desc" } });

export const listLocations = () => findLocations({});

export const searchLocationPage = (query) => searchPage(SEARCH_SOURCE, query, findLocations);

export const getLocation = async (id) => {
  const location = await prisma.viTri.findUnique({ where: { id } });
  if (!location) throw locationNotFound();
  return location;
};

export const createLocation = (data) => prisma.viTri.create({ data });

export const updateLocation = (id, data) =>
  mapDatabaseErrors(prisma.viTri.update({ where: { id }, data }), { P2025: locationNotFound() });

export const deleteLocation = async (id) => {
  const { hinhAnh } = await mapDatabaseErrors(prisma.viTri.delete({ where: { id } }), {
    P2003: new AppError(409, "Vị trí đang có phòng nên không xoá được"),
    P2025: locationNotFound(),
  });
  await discardImage(hinhAnh);
};

export const updateLocationImage = async (id, image) => {
  const { hinhAnh: currentUrl } = await getLocation(id);
  return replaceImage({
    kind: "vi-tri",
    image,
    currentUrl,
    saveUrl: (hinhAnh) => updateLocation(id, { hinhAnh }),
  });
};
