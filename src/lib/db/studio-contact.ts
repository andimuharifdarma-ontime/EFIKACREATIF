import { appEnv } from "@/lib/env";
import { getPrisma } from "./prisma";

export interface PublicStudioContact {
  studioName: string;
  waPhone: string;
}

export async function getPublicStudioContact(): Promise<PublicStudioContact> {
  try {
    const prisma = getPrisma();
    if (!prisma) {
      return { studioName: "Efika Creative Studio", waPhone: appEnv.adminWaPhone };
    }
    const setting = await prisma.studioSetting.findUnique({
      where: { id: "default" },
      select: { studioName: true, waPhone: true },
    });
    return {
      studioName: setting?.studioName?.trim() || "Efika Creative Studio",
      waPhone: setting?.waPhone?.trim() || appEnv.adminWaPhone,
    };
  } catch {
    return { studioName: "Efika Creative Studio", waPhone: appEnv.adminWaPhone };
  }
}

export async function getPublicStudioWaPhone(): Promise<string> {
  const contact = await getPublicStudioContact();
  return contact.waPhone;
}
