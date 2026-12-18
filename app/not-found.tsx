import type { Metadata } from "next";
import Link from "next/link";
import PublicLayout from "./(public)/layout";
import Franjas from "@/components/Franjas";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o cambió de dirección.",
};

const links = [
  ["/productos", "Productos", "Todas las líneas con ficha técnica"],
  ["/catalogo", "Catálogo PDF", "Descarga el catálogo 2026"],
  ["/servicios", "Servicios", "Asesoría, instalación y mantenimiento"],
  ["/#contacto", "Cotizar", "Cuéntanos tu proyecto"],
] as const;

// Página 404 con el menú y el pie del sitio. Sirve tanto para direcciones que
// no existen como para los notFound() de producto.
export default function NotFound() {
  return (
    <PublicLayout>
      <section className="nf">
        <Franjas className="nf-franjas" />
        <div className="nf-inner">
          <p className="eyebrow">Error 404</p>
          <h1 className="speed-title">Esta página no existe</h1>
          <p className="nf-lead">
            Puede que el enlace esté mal escrito o que el producto haya cambiado
            de código. Desde aquí puedes seguir:
          </p>
          <ul className="nf-links">
            {links.map(([href, label, hint]) => (
              <li key={href}>
                <Link href={href}>
                  <strong>{label} ↗</strong>
                  <span>{hint}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="action-primary" href="/">
            Volver al inicio
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
