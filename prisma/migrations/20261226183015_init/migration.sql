-- CreateEnum
CREATE TYPE "role" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "nguoi_dung" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "pass_word" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "birth_day" DATE,
    "gender" BOOLEAN,
    "role" "role" NOT NULL DEFAULT 'USER',
    "avatar" VARCHAR(500),

    CONSTRAINT "nguoi_dung_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vi_tri" (
    "id" SERIAL NOT NULL,
    "ten_vi_tri" VARCHAR(255) NOT NULL,
    "tinh_thanh" VARCHAR(255) NOT NULL,
    "quoc_gia" VARCHAR(255) NOT NULL,
    "hinh_anh" VARCHAR(500),

    CONSTRAINT "vi_tri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phong" (
    "id" SERIAL NOT NULL,
    "ten_phong" VARCHAR(255) NOT NULL,
    "khach" INTEGER NOT NULL,
    "phong_ngu" INTEGER NOT NULL,
    "giuong" INTEGER NOT NULL,
    "phong_tam" INTEGER NOT NULL,
    "mo_ta" VARCHAR(2000),
    "gia_tien" INTEGER NOT NULL,
    "may_giat" BOOLEAN NOT NULL DEFAULT false,
    "ban_la" BOOLEAN NOT NULL DEFAULT false,
    "tivi" BOOLEAN NOT NULL DEFAULT false,
    "dieu_hoa" BOOLEAN NOT NULL DEFAULT false,
    "wifi" BOOLEAN NOT NULL DEFAULT false,
    "bep" BOOLEAN NOT NULL DEFAULT false,
    "do_xe" BOOLEAN NOT NULL DEFAULT false,
    "ho_boi" BOOLEAN NOT NULL DEFAULT false,
    "ban_ui" BOOLEAN NOT NULL DEFAULT false,
    "hinh_anh" VARCHAR(500),
    "ma_vi_tri" INTEGER NOT NULL,
    "ma_nguoi_tao" INTEGER NOT NULL,

    CONSTRAINT "phong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dat_phong" (
    "id" SERIAL NOT NULL,
    "ma_phong" INTEGER NOT NULL,
    "ma_nguoi_dat" INTEGER NOT NULL,
    "ngay_den" DATE NOT NULL,
    "ngay_di" DATE NOT NULL,
    "so_luong_khach" INTEGER NOT NULL,
    "gia_tien" INTEGER NOT NULL,

    CONSTRAINT "dat_phong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "binh_luan" (
    "id" SERIAL NOT NULL,
    "ma_phong" INTEGER NOT NULL,
    "ma_nguoi_binh_luan" INTEGER NOT NULL,
    "ngay_binh_luan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "noi_dung" VARCHAR(1000) NOT NULL,
    "sao_binh_luan" INTEGER NOT NULL,

    CONSTRAINT "binh_luan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nguoi_dung_email_key" ON "nguoi_dung"("email");

-- CreateIndex
CREATE INDEX "phong_ma_vi_tri_idx" ON "phong"("ma_vi_tri");

-- CreateIndex
CREATE INDEX "phong_ma_nguoi_tao_idx" ON "phong"("ma_nguoi_tao");

-- CreateIndex
CREATE INDEX "dat_phong_ma_phong_idx" ON "dat_phong"("ma_phong");

-- CreateIndex
CREATE INDEX "dat_phong_ma_nguoi_dat_idx" ON "dat_phong"("ma_nguoi_dat");

-- CreateIndex
CREATE INDEX "binh_luan_ma_nguoi_binh_luan_idx" ON "binh_luan"("ma_nguoi_binh_luan");

-- CreateIndex
CREATE UNIQUE INDEX "binh_luan_ma_phong_ma_nguoi_binh_luan_key" ON "binh_luan"("ma_phong", "ma_nguoi_binh_luan");

-- AddForeignKey
ALTER TABLE "phong" ADD CONSTRAINT "phong_ma_vi_tri_fkey" FOREIGN KEY ("ma_vi_tri") REFERENCES "vi_tri"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phong" ADD CONSTRAINT "phong_ma_nguoi_tao_fkey" FOREIGN KEY ("ma_nguoi_tao") REFERENCES "nguoi_dung"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_ma_phong_fkey" FOREIGN KEY ("ma_phong") REFERENCES "phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_ma_nguoi_dat_fkey" FOREIGN KEY ("ma_nguoi_dat") REFERENCES "nguoi_dung"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binh_luan" ADD CONSTRAINT "binh_luan_ma_phong_fkey" FOREIGN KEY ("ma_phong") REFERENCES "phong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binh_luan" ADD CONSTRAINT "binh_luan_ma_nguoi_binh_luan_fkey" FOREIGN KEY ("ma_nguoi_binh_luan") REFERENCES "nguoi_dung"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Phần viết tay: Prisma không mô tả được trong schema. Lý do ở mục 4 của docs/03-database.md.
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_ngay_hop_le"
  CHECK ("ngay_di" > "ngay_den");
ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_so_khach_hop_le"
  CHECK ("so_luong_khach" >= 1);
ALTER TABLE "binh_luan" ADD CONSTRAINT "binh_luan_sao_hop_le"
  CHECK ("sao_binh_luan" BETWEEN 1 AND 5);

ALTER TABLE "dat_phong" ADD CONSTRAINT "dat_phong_khong_trung_lich"
  EXCLUDE USING gist ("ma_phong" WITH =, daterange("ngay_den", "ngay_di", '[)') WITH &&);
