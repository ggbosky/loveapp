import type { Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  welcomeMessage:
    "Zlato, čas letí jako voda a brzy budeme slavit naše výročí, tak jsem vytvořil tuhle aplikaci, která ti bude pomáhat, když ti nebude nejlíp, kam budeš moct psát nějaké hezké vzkazíky, co uvidím jenom já, budeš si tam moci vylívat svoje srdíčko, můžeme tam přidávat naše společné fotečky, vzpomínky a zároveň tam můžeme naplánovat to nejkrásnější rande. Kytičky jsou krásný, plyšáci taky, ale kdo má takovou vymoženost. :)",
  startDate: "2026-11-07",
};

export async function getSettings(): Promise<Settings> {
  return DEFAULT_SETTINGS;
}
