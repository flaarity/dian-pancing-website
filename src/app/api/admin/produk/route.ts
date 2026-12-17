import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import { KATEGORI_LIST } from "@/lib/shop";
import { resolveProductImage } from "@/lib/product-image";

async function ensureAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 }) };
  }
  if (user.role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Akses ditolak. Khusus Admin." }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const guard = await ensureAdmin();
  if (guard.error) return guard.error;

  const products = await prisma.produkAlatPancing.findMany({
    include: { detailKategori: true },
    orderBy: { idProduk: "asc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const guard = await ensureAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const namaProduk = String(body?.namaProduk ?? "").trim();
    const kategori = String(body?.kategori ?? "").trim();
    const harga = Number(body?.harga);
    const stok = Number(body?.stok);
    const deskripsiProduk = String(body?.deskripsiProduk ?? "").trim();
    const rawGambar = String(body?.gambar ?? "").trim();
    const jenisAlat = String(body?.jenisAlat ?? "").trim() || null;
    const jenisUmpan = String(body?.jenisUmpan ?? "").trim() || null;
    const statusKategori =
      String(body?.statusKategori ?? "Aktif").trim() || "Aktif";
    const deskripsiKategori =
      String(body?.deskripsiKategori ?? "").trim() ||
      `Kategori ${kategori} Dian Pancing Solo`;

    if (namaProduk.length < 3) {
      return NextResponse.json(
        { error: "Nama produk minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (!(KATEGORI_LIST as readonly string[]).includes(kategori)) {
      return NextResponse.json(
        { error: "Kategori produk tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(harga) || harga < 1000) {
      return NextResponse.json(
        { error: "Harga produk harus bilangan bulat minimal Rp1.000." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stok) || stok < 0) {
      return NextResponse.json(
        { error: "Stok produk harus bilangan bulat 0 atau lebih." },
        { status: 400 }
      );
    }

    if (deskripsiProduk.length < 10) {
      return NextResponse.json(
        { error: "Deskripsi produk minimal 10 karakter." },
        { status: 400 }
      );
    }

    const gambar = resolveProductImage({
      namaProduk,
      kategori,
      deskripsiProduk,
      gambar: rawGambar,
    });

    const created = await prisma.$transaction(async (tx) => {
      const idProduk = await generateId(ID_PREFIX.PRODUK, tx);
      const idKategori = await generateId(ID_PREFIX.KATEGORI, tx);

      return tx.produkAlatPancing.create({
        data: {
          idProduk,
          namaProduk,
          kategori,
          harga,
          stok,
          deskripsiProduk,
          gambar,
          detailKategori: {
            create: {
              idKategori,
              namaKategori: kategori,
              deskripsiKategori,
              jenisAlat,
              jenisUmpan,
              statusKategori,
            },
          },
        },
        include: { detailKategori: true },
      });
    });

    return NextResponse.json(
      {
        message: `Produk "${created.namaProduk}" (${created.idProduk}) berhasil ditambahkan.`,
        product: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/produk error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan produk baru." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const guard = await ensureAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await request.json().catch(() => null);
    const rawIds = Array.isArray(body?.ids) ? body.ids : [];
    const ids: string[] = Array.from(
      new Set(
        rawIds
          .map((id: unknown) => String(id ?? "").trim())
          .filter((id: string) => id.length > 0)
      )
    );

    if (ids.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal satu produk untuk dihapus." },
        { status: 400 }
      );
    }

    const existing = await prisma.produkAlatPancing.findMany({
      where: { idProduk: { in: ids } },
      select: {
        idProduk: true,
        namaProduk: true,
        _count: { select: { detailOrders: true } },
      },
    });

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Produk yang dipilih tidak ditemukan." },
        { status: 404 }
      );
    }

    const deletable = existing.filter((p) => p._count.detailOrders === 0);
    const blocked = existing.filter((p) => p._count.detailOrders > 0);
    const blockedIds = blocked.map((p) => p.idProduk);
    const blockedNames = blocked.map((p) => p.namaProduk);

    if (deletable.length === 0) {
      return NextResponse.json(
        {
          error:
            blocked.length === 1
              ? `Produk "${blocked[0].namaProduk}" tidak dapat dihapus karena sudah pernah dipesan.`
              : `${blocked.length} produk yang dipilih tidak dapat dihapus karena sudah memiliki riwayat pesanan.`,
          blockedIds,
          blockedNames,
        },
        { status: 409 }
      );
    }

    const deletedIds = deletable.map((p) => p.idProduk);
    await prisma.produkAlatPancing.deleteMany({
      where: { idProduk: { in: deletedIds } },
    });

    const message =
      blocked.length > 0
        ? `${deletedIds.length} produk berhasil dihapus. ${blocked.length} produk dilewati karena sudah memiliki riwayat pesanan (${blockedNames.join(", ")}).`
        : `${deletedIds.length} produk berhasil dihapus.`;

    return NextResponse.json({
      message,
      deletedIds,
      blockedIds,
      blockedNames,
    });
  } catch (error) {
    console.error("DELETE /api/admin/produk error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus produk yang dipilih." },
      { status: 500 }
    );
  }
}
