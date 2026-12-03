"use client";

import { useEffect, useState } from "react";
import { esTemporadaNavidad } from "@/lib/temporada";

/** true solo en temporada (o con ?navidad=1); false en el servidor y fuera de fechas. */
export function useNavidad() {
  const [activa, setActiva] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("navidad");
    setActiva(q === "1" ? true : q === "0" ? false : esTemporadaNavidad());
  }, []);
  return activa;
}
