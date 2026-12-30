import Image from "next/image";
import type { Product } from "@/config/catalogue";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product">
      {product.image && <Image src={product.image} alt={product.name} width={420} height={350} />}
      <small>{product.category}</small>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
    </article>
  );
}
