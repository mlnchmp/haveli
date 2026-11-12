/** A photograph with its intrinsic size (for layout and to avoid upscaling). */
export interface Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
}
